# Buggar och felsökning

När jag gick igenom den befintliga koden med hjälp av AI hittade vi tre möjliga buggar. Jag vill inte rätta dem innan jag har skrivit tester som visar att problemen faktiskt finns. Nedan är mina anteckningar inför testningen.

## BUG-01 – Flera quizresultat vid långsamt API (inl 1)

Status: Misstänkt bugg, ännu inte testad.

**Problem:** När man klickar på Reveal my hero och API:t svarar långsamt verkar det som att man kan klicka igen. Det kan i så fall skapa flera submissions för samma quiz.

**Kod:** `client/src/pages/quizPage.ts` och `client/src/app.ts`.

**Så vill jag testa:** Jag slutför quizet mot testdatabasen, håller POST-anropet väntande och försöker skicka igen. Jag kontrollerar att knappen blir inaktiverad och att bara ett anrop skickas. Testfall: E2E-06.

**Möjlig lösning:** Ett pending-state som inaktiverar knappen under inskicket och förhindrar dubbla anrop. Jag behöver också kontrollera att användaren kan försöka igen om inskicket misslyckas.

| Moment | Utfall/länk |
| --- | --- |
| Reproduktion och rött test lokalt | Återstår |
| Commit och röd CI | Återstår |
| Blockerad merge | Återstår |
| Orsak och kodfix | Återstår |
| Grönt test lokalt och i CI | Återstår |
| PR och merge | Återstår |

## BUG-02 – Blanksteg som användarnamn (inl 2)

Status: Misstänkt bugg, ännu inte testad.

I `src/routes/submissions.routes.ts` kontrollerar POST att användarnamnet finns och är en sträng. En sträng som bara innehåller blanksteg verkar däremot passera valideringen. Jag vill även kontrollera PATCH.

Jag tänker skriva ett integrationstest där jag skickar giltiga svar men ett användarnamn med enbart blanksteg. Det jag förväntar mig är ett 400-svar och att ingen submission skapas. Frontendens fallback till Anonymous Dev ska däremot fortfarande fungera eftersom det är avsiktligt.

Rött test, orsak, fix, grönt test och PR: fylls i efter testning.

## BUG-03 – Längd på författarnamn för kommentarer (inl 2)

Status: Misstänkt bugg, ännu inte testad.

I `src/utils/validateCommentInput.ts` tillåts upp till 100 tecken, medan kolumnen `author` i `database/schema.sql` har `VARCHAR(50)`. Det innebär att valideringen och databasen inte har samma gräns.

Jag tänker skriva enhetstester där 50 tecken godkänns och 51 tecken avvisas, utifrån databasens nuvarande gräns. Om det bekräftas vill jag rätta valideringen. Jag kan även komplettera med ett test av API:t.

Rött test, orsak, fix, grönt test och PR: fylls i efter testning.

## Övrigt – Biome

I [PR #42](https://github.com/AlexJCodes/which-dev-hero-are-you-api/pull/42) upptäckte Codex ett problem med Biome. `npm run lint` i roten gick inte igenom på grund av de nästlade konfigurationerna. Backendens lint direkt mot `src` och frontendens verifiering rapporterades fungera.

Detta vill jag rätta innan jag sätter upp CI. Jag räknar det som ett problem med utvecklingsverktygen och inte som den bugg som ska visas med E2E i uppgift 1.
