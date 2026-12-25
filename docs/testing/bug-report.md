# Buggar och felsökning

När jag gick igenom koden med hjälp av AI hittade vi tre möjliga buggar. BUG-01 och BUG-03 reproducerades med tester före fixen. BUG-02 sköts upp.

## BUG-01 – Flera quizresultat vid långsamt API (inl 1)

**Status:** Reproducerad och åtgärdad i PR #48. Fixen verifierades i CI.

**Problem:** Före fixen skickades två POST-anrop till `/submissions` när användaren dubbelklickade på Reveal my hero medan API-anropet pågick. Det kunde resultera i flera sparade resultat för samma quiz.

Varje sparat resultat får ett eget ID. Ett dubbelklick kan därför ge onödiga databasposter och olika delningslänkar för samma omgång.

**Kod:** `client/src/pages/quizPage.ts` och `client/src/app.ts`.

**Regressionstest:** `__tests__/e2e/quiz.spec.ts`

`should prevent duplicate submissions when double-clicking reveal my hero`

Jag slutför quizet mot testdatabasen och låter Playwrights `page.route()` hålla POST-anropen väntande medan jag dubbelklickar på Reveal my hero. Sedan släpper jag anropen vidare och kontrollerar att endast ett POST-anrop skickades och att rätt hjälte visas.

Jag använder riktiga API-anrop och ingen fast väntetid.

**Förväntat resultat:** Ett POST-anrop.

**Resultat före fixen:** Två POST-anrop.

**Orsak:** Applikationen saknade ett tillstånd som kontrollerade om ett inskick redan pågick. Eftersom `await` inte förhindrar att funktionen anropas igen kunde flera POST-anrop skickas samtidigt.

**Lösning:** Jag implementerade ett pending-state med `isSubmitting` och en guard clause i `client/src/app.ts`. När ett inskick pågår avslutas efterföljande funktionsanrop innan ett nytt API-anrop kan skickas. Tillståndet återställs i ett `finally`-block.

Jag sätter `isSubmitting` till `true` före anropet till API:t. `finally` återställer värdet till `false` både när inskicket lyckas och när det misslyckas.

Regressionstestet ändrades inte efter att buggen hade reproducerats.

**Begränsning:** Lösningen skyddar mot upprepade inskick inom samma quizvy. Den gör inte API:t idempotent och inaktiverar inte knappen visuellt.

Med idempotens i backend skulle upprepade anrop för samma inskick kunna ge tillbaka det sparade resultatet, till exempel med en idempotensnyckel. I dag kan två giltiga POST-anrop som når API:t skapa varsin post. Jag skulle också kunna inaktivera knappen och visa en laddningsindikator medan resultatet sparas, så att användaren ser att klicket registrerades.

| Moment | Utfall/länk |
| --- | --- |
| Reproduktion och rött test lokalt | 3 av 3 körningar misslyckades |
| RED | [Regressionstest i bcadc4d](https://github.com/AlexJCodes/which-dev-hero-are-you-api/commit/bcadc4d) · [Röd CI på 4873d1c – 6 godkända och 1 misslyckat test](https://github.com/AlexJCodes/which-dev-hero-are-you-api/actions/runs/49897909652) |
| Blockerad merge | Verifierad genom branch protection |
| Orsak och kodfix | [Commit 8204a17](https://github.com/AlexJCodes/which-dev-hero-are-you-api/commit/8204a17b81c4c69e0457d7706772eaa6ea50c667) |
| GREEN | [Grön CI – 7 godkända tester på 6,7 sekunder](https://github.com/AlexJCodes/which-dev-hero-are-you-api/actions/runs/50039356191) |
| PR och merge | [PR #48](https://github.com/AlexJCodes/which-dev-hero-are-you-api/pull/48) – mergad i `67c807e` |

**Övrig lärdom:** De två första CI-försöken misslyckades på grund av att Docker Hub returnerade HTTP 429. Båda försöken stannade när MySQL-imagen skulle hämtas, innan E2E-testerna kördes. Genom att använda Amazon ECR Public som alternativt image registry i CI kunde testmiljön startas och regressionstestet köras. [CI-försöken](https://github.com/AlexJCodes/which-dev-hero-are-you-api/actions/runs/49896381720)

## BUG-02 – Blanksteg som användarnamn (inl 2)

**Status:** Uppskjuten och utanför den genomförda uppgiften.

Den ursprungliga observationen var att POST-valideringen av användarnamn i `src/routes/submissions.routes.ts` kunde släppa igenom en sträng som bara innehåller blanksteg. Det finns ingen testreproduktion eller fix för BUG-02 i PR #50.

## BUG-03 – Längd på författarnamn för kommentarer (inl 2)

**Status:** Reproducerad med ett enhetstest och åtgärdad i PR #50. Gränsvärdena verifierades även via API:t.

I `src/utils/validateCommentInput.ts` var gränsen 100 tecken efter trimning. Kolumnen `character_comments.author` i MySQL är `VARCHAR(50)`. Valideringen godkände därför namn som överskred databasens maxlängd. [Databasschema](../../database/schema.sql)

```ts
test('should reject an author with 51 characters', () => {
    expect(isValidCommentAuthor('a'.repeat(51))).toBe(false)
})
```

| Steg | Resultat | Underlag |
| --- | --- | --- |
| RED | Förväntat `false`, fick `true`. 15 godkända och 1 misslyckat enhetstest. | [Commit 108b057](https://github.com/AlexJCodes/which-dev-hero-are-you-api/commit/108b057) · [Rött test](screenshots/bug-03-unit-tests-red.png) |
| GREEN | Gränsen sänktes från 100 till 50 och samma regressionstest passerade. Alla 16 dåvarande enhetstester blev gröna. | [Commit bda2fc4](https://github.com/AlexJCodes/which-dev-hero-are-you-api/commit/bda2fc4) · [Grönt test](screenshots/bug-03-unit-tests-green.png) |
| Efter fixen | Två enhetstester med mockad `fetch` gav totalt 18 enhetstester. Fem integrationstester lades till, varav två täcker författargränsen. | [Commit d506309](https://github.com/AlexJCodes/which-dev-hero-are-you-api/commit/d506309) · [Slutliga enhets- och integrationstester](screenshots/unit-tests-green.png) |

Både POST och PATCH använder den gemensamma valideringen. När namnet är ogiltigt svarar routes med HTTP 400 och anger `max 50 characters`. POST-meddelandet är `Author is required and must be a non-empty string with max 50 characters`. PATCH-meddelandet är `Author must be a non-empty string with max 50 characters`. [Validering](../../src/utils/validateCommentInput.ts) · [Kommentarsroutes](../../src/routes/comments.routes.ts)

Supertest skickar POST till `/characters/yoda/comments` genom Express mot den lokala MySQL-databasen. Ett författarnamn på 50 tecken ger HTTP 201 och rätt författarnamn och karaktärs-ID. Ett namn på 51 tecken ger HTTP 400, `success: false` och ett meddelande som innehåller `max 50 characters`. Ett skapat testinlägg raderas efter testet. [Integrationstester](../../__tests__/integration/api.test.ts) · [BUG-03 i README](../../README.md#bug-03--comment-author-length) · [PR #50](https://github.com/AlexJCodes/which-dev-hero-are-you-api/pull/50)

## Övrigt – Biome

**Status:** Åtgärdat.

I [PR #42](https://github.com/AlexJCodes/which-dev-hero-are-you-api/pull/42) upptäckte Codex ett problem med Biome. `npm run lint` i roten gick inte igenom på grund av de nästlade konfigurationerna. Backendens lint direkt mot `src` och frontendens verifiering rapporterades fungera.

Problemet åtgärdades i [PR #44](https://github.com/AlexJCodes/which-dev-hero-are-you-api/pull/44) genom att sätta `root: false` i frontendens Biome-konfiguration.

Lint fungerar nu både lokalt och i vår CI-pipeline, som implementerades i [PR #47](https://github.com/AlexJCodes/which-dev-hero-are-you-api/pull/47).

Jag räknar detta som ett problem med utvecklingsverktygen och inte som den bugg som ska visas med E2E i uppgift 1.
