# Teststrategi

## Hur jag tänkt arbeta

Jag vill börja med E2E och få de viktigaste användarflödena att fungera i CI innan jag går vidare till enhets- och integrationstester. Jag tycker det blir ett bra sätt att förstå skillnaden mellan de olika typerna av testning. Målet är att skriva testerna själv och använda AI som stöd vid bland annat felsökning, granskning och automatisering.

## Miljöer

När jag tog upp projektet igen fungerade inte den gamla Aiven-databasen. Med hjälp av Codex satte jag upp lokal MySQL via Docker. Jag flyttade även produktionen till TiDB och konfigurerade Render. Se [PR #42](https://github.com/AlexJCodes/which-dev-hero-are-you-api/pull/42).

| Miljö | Databas | Användning |
| --- | --- | --- |
| Development | `dev_hero_dev`, port 3306 | Lokal utveckling, API på 3000 |
| Test | `dev_hero_test`, port 3307 | Automatiserade tester, API på 3001 |
| CI | Tillfällig MySQL med samma schema och seed | GitHub Actions |
| Production | `dev_hero_prod` på TiDB | Live via Vercel och Render |

Jag startar testdatabasen med Docker Compose före Playwright. Playwright startar en separat frontend på port 5174 och ett lokalt API på port 3001. Frontendens `VITE_API_BASE_URL`, API:ts hälsokontroll och testernas API-anrop använder samma fasta localhost-adress. API:t ansluter till `dev_hero_test` på port 3307 och hälsokontrollen bekräftar att databasen går att nå.

Varje test har en egen sida. Testerna som slutför quizet väljer sju kända svar från seed-datan och hämtar resultatens ID:n från webbläsarens POST-svar. Testet för den sparade länken skapar ett eget resultat via API:t. Testerna raderar de sparade resultaten i `finally`-block som körs även när en kontroll misslyckas. Testet för en ogiltig länk börjar vänta på API-svaret innan sidan öppnas och kontrollerar sedan svaret och sidan.

## Testfiler

```text
__tests__/
├── e2e/
│   ├── landing.spec.ts
│   ├── explore.spec.ts
│   ├── quiz.spec.ts
│   ├── result.spec.ts
│   └── test-environment.ts
├── integration/
│   └── submissions.test.ts
└── unit/
    └── calculateResult.test.ts
```

Playwright kör sju Chromium-tester från `*.spec.ts` i `__tests__/e2e/`. Biome kontrollerar TypeScript-filerna under `__tests__/` och `playwright.config.ts`.

Jag delar upp testen med kommentarerna `Given`, `When` och `Then`. Det hjälper mig att se vilka förutsättningar jag behöver, vilken handling jag testar och vad jag förväntar mig efteråt.

- **Given** beskriver förutsättningarna, till exempel att appen körs eller att testdata finns.
- **When** beskriver vad användaren gör, till exempel att öppna startsidan.
- **Then** innehåller kontrollerna av det förväntade resultatet, till exempel att rubriken och knapparna visas.

## Inlämning 1 – E2E med Playwright

De här testfallen körs mot det lokala API:t och testdatabasen med `npm run test:e2e`.

| ID | Testfall | Förväntat resultat |
| --- | --- | --- |
| Smoke | Öppna startsidan | Rubriken, namnfältet och knapparna Start Quiz och Explore heroes visas. |
| E2E-01 | Slutför quiz för Alex med kända svar | Alex, Elder Byte, undertiteln och knappen Copy result link visas. Adressen får en `submission`-parameter. |
| E2E-02 | Öppna quizet utan att välja svar | Första frågan visas och Next question är inaktiverad. |
| E2E-03 | Öppna sparad resultatlänk | Alex, Elder Byte och The Wise Refactor Master visas. |
| E2E-04 | Explore Heroes och tillbaka | Sex namngivna hjältar visas och Back öppnar startsidan. |
| E2E-05 | Öppna en ogiltig resultatlänk | API:t svarar med HTTP 404, Result not found visas och Back to start leder till startsidan. |
| E2E-06 | Dubbelklicka på Reveal my hero medan inskicket väntar | Ett POST-anrop skickas till `/submissions` och Elder Byte visas. |

Den 16 december 2026 gav tre körningar i rad med `npm run test:e2e` 6/6 godkända tester vardera. Databasen hade samma submission-ID:n före och efter varje körning. Det gällde även när Codex framkallade ett misslyckande i vart och ett av de två tester som skapar resultat.

I E2E-06 använder jag `page.route()` för att hålla POST-anropen väntande tills dubbelklicket är klart. Sedan släpper jag dem vidare till det riktiga test-API:t och kontrollerar resultatet och antalet POST-anrop. I testets `finally` släpper jag anropen även om en kontroll misslyckas och raderar resultaten från de lyckade POST-svaren. [BUG-01](bug-report.md#bug-01--flera-quizresultat-vid-långsamt-api-inl-1)

## CI och kvalitetssäkring

Jag använder Biome för att få snabb återkoppling på lintfel i koden och GitHub Actions för att köra samma kontroller vid varje PR. Med branch protection blev det tydligt hur ett misslyckat test kan stoppa en merge till `main`.

1. Biome-problemet som upptäcktes i PR #42 rättades i [PR #44](https://github.com/AlexJCodes/which-dev-hero-are-you-api/pull/44).
2. Jag satte upp Playwright med ett smoke test och fem användarflödestester. Regressionstestet för BUG-01 blev det sjunde testet.
3. Jag skrev `.github/workflows/ci.yml` själv med stöd från ChatGPT. Workflowet kör lint, backendbygge, frontendverifiering och sju Chromium-tester på Ubuntu med Node.js 24 vid PR mot `main` och push till `main`. Jobbet väntar på att den tillfälliga MySQL-databasen är seedad och redo. Rapporten laddas upp när den finns, även vid testfel, och databasvolymen tas bort med `docker compose down -v`.
4. Branch protection kräver PR och godkänd `Quality checks` för `main`. Eftersom det är ett individuellt projekt krävs ingen extra granskare.
5. BUG-01 reproducerades i tre lokala körningar i rad. CI på `4873d1c` gav 6 godkända och 1 misslyckat test. Branch protection blockerade merge. [Röd CI](https://github.com/AlexJCodes/which-dev-hero-are-you-api/actions/runs/49897909652)
6. Frontendfixen i `8204a17` gav 7 godkända tester på 6,7 sekunder i CI med samma regressionstest. Båda CI-körningarna laddade upp Playwright-rapporten och tog bort testdatabasens volym. [Grön CI](https://github.com/AlexJCodes/which-dev-hero-are-you-api/actions/runs/50039356191) · [PR #48](https://github.com/AlexJCodes/which-dev-hero-are-you-api/pull/48)
7. Bygg vidare på samma CI i inlämning 2.

De två första CI-försöken för BUG-01 stannade när Docker Hub svarade HTTP 429 vid hämtningen av MySQL-imagen. Därför använder CI Amazon ECR Public via `MYSQL_IMAGE`, satt till `public.ecr.aws/docker/library/mysql:8.4`. Då kunde testdatabasen starta med MySQL 8.4. Lokalt är `mysql:8.4` fortfarande standard. [CI-försöken](https://github.com/AlexJCodes/which-dev-hero-are-you-api/actions/runs/49896381720) · [Commit 4873d1c](https://github.com/AlexJCodes/which-dev-hero-are-you-api/commit/4873d1c)

Innan regressionstestet lades till granskade Codex workflowet och verifierade kommandona lokalt i en separat Ubuntu-miljö med Node.js 24. Alla sex tester passerade. En körning med en avsiktligt kort timeout gav felkod och skapade en HTML-rapport, en skärmbild och en trace. Codex kontrollerade även att den tillfälliga databasvolymen togs bort. Körningar på GitHubs runners och deras rapporter visas i [GitHub Actions](https://github.com/AlexJCodes/which-dev-hero-are-you-api/actions).

Jag vill använda tydliga testnamn och selectors som utgår från vad användaren ser. Undviker fasta väntetider och att försvaga assertions eller skippa tester för att få en grön körning. En grön CI betyder att de kontroller jag faktiskt lagt in passerar, inte att appen är helt buggfri.

## Inlämning 2 – enhets- och integrationstester

| Typ | Det jag vill testa |
| --- | --- |
| Enhet | `calculateResult` med majoritet, upprepade svar och gränsfall. Bestäm förväntat beteende vid lika resultat innan testet skrivs. |
| Enhet | Validering av kommentarer, inklusive 50/51 tecken, tomma värden och fel typ. |
| Enhet med mock | `validateAnswers` med mockad `getCharacterIds` för giltiga och ogiltiga svar. |
| Integration | Express-routes via Supertest, t.ex. giltig submission, blankt namn, ogiltiga svar och 404. |
| Integration med API-mock | Frontendens quiz- eller hjälteflöde tillsammans med API-lagret. Mocka `fetch` och kontrollera att data visas eller att felmeddelande visas. |

Jag siktar på minst fem enhetstester och tre integrationstester. Några integrationstester kan gå mot den riktiga lokala testdatabasen, men mockade funktioner och API-anrop ska även testas separat så att externa tjänster inte behövs. Jag behöver skilja på ett integrationstest av flera delar och ett isolerat test av en fetch-funktion.

## Inlämning 2 – E2E för VG

Här vill jag använda Playwrights `page.route()` för att kontrollera API-svaren och göra testerna mer förutsägbara. Jag återanvänder mock-data och helpers/fixtures där det behövs.

| ID | Mockat fall | Vad jag vill kontrollera | Varför mocka? |
| --- | --- | --- | --- |
| VG-E2E-01 | Success, t.ex. GET /characters med 200 och kända hjältar | Rätt hjältar visas. | Förutsägbar data utan beroende av databasen. |
| VG-E2E-02 | GET /questions med HTTP 500 | Felmeddelande visas. Try again fungerar när API:t sedan svarar rätt. | Jag kan framkalla ett serverfel utan att stänga ner API:t. |
| VG-E2E-03 | GET /questions med 200 och tom array | No questions found visas, Back to start fungerar. | Jag slipper tömma databasen för att testa tomt svar. |
| VG-E2E-04 | GET /questions med kontrollerat fördröjt svar | Loading visas medan anropet väntar och försvinner när frågorna laddats. | Jag kan styra när svaret kommer utan att förlita mig på faktisk nätverksfördröjning. |

För det långsamma svaret vill jag hålla anropet väntande tills testet kontrollerat loading-state, sedan släppa ett giltigt svar. Ingen `sleep` eller `waitForTimeout`. Jag kör VG-sviten tre gånger i rad och sparar resultatet från varje körning. Testnamnen ska beskriva beteendet.

## Dokumentation

Jag fyller i [uppgift 1](assignment-1.md) och [uppgift 2](assignment-2.md) efter hand. Röda och gröna tester samt länkar till PR och CI sparas i [buggrapporterna](bug-report.md). AI-arbetet dokumenteras i [AI-loggen](ai-log.md). README ska innehålla de delar som krävs i uppgifterna, även om den länkar vidare till mer detaljerade dokument.
