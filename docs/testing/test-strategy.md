# Teststrategi

Jag började med att testa de viktigaste användarflödena i Chromium. Sedan lade jag till enhetstester för quizlogik och validering, integrationstester mot MySQL och webbläsartester som styr utvalda API-svar. Med `Given`, `When` och `Then` visar jag förutsättningarna, handlingen och vad testet kontrollerar. I webbläsartesterna använder jag till exempel knappar och rubriker som användaren kan se.

## Miljöer

När jag tog upp projektet igen fungerade den gamla Aiven-databasen inte längre. Med hjälp av Codex satte jag upp lokal MySQL via Docker. Jag flyttade produktionen till TiDB och konfigurerade Render. [PR #42](https://github.com/AlexJCodes/which-dev-hero-are-you-api/pull/42)

| Miljö | Databas | Användning |
| --- | --- | --- |
| Utveckling | `dev_hero_dev`, port 3306 | Lokal utveckling, API på 3000 |
| Test | `dev_hero_test`, port 3307 | Integrationstester och Playwright |
| CI | Tillfällig MySQL med samma schema och seed | GitHub Actions |
| Produktion | `dev_hero_prod` på TiDB | Live via Vercel och Render |

Enhetstesterna körs i Vitest utan databas eller frontendserver. Integrationstesterna läser lösenordet ur `.env.test`, sätter lokala databasvariabler och importerar Express-appen direkt via Supertest. De testar riktiga routes, validering, repositories och MySQL. Sviten stänger databaspoolen efter körningen.

Playwright startar API:t på port 3001 och Vite på 5174. API:ts hälsokontroll bekräftar att testdatabasen går att nå. Frontendens `VITE_API_BASE_URL` och testernas API-anrop använder samma localhost-adress. Det gäller även när endast de fyra mockade testerna väljs. [Lokal testmiljö](../../README.md#test-setup) · [Playwright-konfiguration](../../playwright.config.ts) · [Vitest-konfiguration](../../vitest.config.mts)

## Testfiler och kommandon

```text
__tests__/
├── e2e/
│   ├── fixtures/
│   │   └── mock-data.ts
│   ├── explore.spec.ts
│   ├── landing.spec.ts
│   ├── mocked-api.spec.ts
│   ├── quiz.spec.ts
│   ├── result.spec.ts
│   └── test-environment.ts
├── integration/
│   └── api.test.ts
└── unit/
    ├── calculateResult.test.ts
    ├── questionsApi.test.ts
    ├── validateAnswers.test.ts
    └── validateCommentInput.test.ts
```

Vitest hittar `*.test.ts` i katalogerna för enhet och integration. Playwright kör `*.spec.ts` i Chromium, med en worker och noll omkörningar. `test-environment.ts` och `fixtures/mock-data.ts` delas av testerna och räknas inte som testfiler. Det finns 10 testfiler med 34 tester.

| Kommando | Omfattning |
| --- | --- |
| `npm test` | 18 enhetstester, 5 integrationstester och 11 Playwright-tester i följd |
| `npm run test:unit` | Enhetstester i Vitest |
| `npm run test:integration` | Integrationstester i Vitest med Supertest och test-MySQL |
| `npm run test:e2e` | Alla 11 Playwright-tester, varav 4 med svar från mockar |
| `npm run test:e2e:mocked` | 4 Playwright-tester med mockade svar |
| `npm run test:e2e -- landing.spec.ts explore.spec.ts quiz.spec.ts result.spec.ts` | De 7 ursprungliga Playwright-testerna |

[Fler testkommandon](../../README.md#running-tests) · [Testtabell](../../README.md#test-table)

## Inlämning 1 – E2E med Playwright

| ID | Testfall | Förväntat resultat |
| --- | --- | --- |
| Smoke | Öppna startsidan | Rubriken, namnfältet och knapparna Start Quiz och Explore Heroes visas. |
| E2E-01 | Slutför quiz för Alex med kända svar | Alex, Elder Byte, undertiteln och knappen Copy result link visas. Adressen får en `submission`-parameter. |
| E2E-02 | Öppna quizet utan att välja svar | Första frågan visas och Next question är inaktiverad. |
| E2E-03 | Öppna sparad resultatlänk | Alex, Elder Byte och The Wise Refactor Master visas. |
| E2E-04 | Explore Heroes och tillbaka | Sex namngivna hjältar visas och Back öppnar startsidan. |
| E2E-05 | Öppna en ogiltig resultatlänk | API:t svarar med HTTP 404, Result not found visas och Back to start leder till startsidan. |
| E2E-06 | Dubbelklicka på Reveal my hero medan inskicket väntar | Ett POST-anrop skickas till `/submissions` och Elder Byte visas. |

Varje test har en egen sida. Testerna som slutför quizet väljer sju kända svar från seed-datan och hämtar resultatens ID:n från webbläsarens POST-svar. Testet för den sparade länken skapar ett eget resultat via API:t. De raderar sina resultat i `finally`, även vid testfel. Testet för den ogiltiga länken börjar vänta på API-svaret innan sidan öppnas.

Den 16 december 2026 gav tre lokala körningar av den dåvarande sviten 6/6 godkända tester vardera. Databasen hade samma submission-ID:n före och efter körningarna. Codex verifierade även rensningen när en assertion fick misslyckas avsiktligt i vart och ett av de två testerna som då skapade resultat.

Regressionstestet för BUG-01 blev det sjunde testet. `page.route()` håller POST-anropen väntande medan testet dubbelklickar. Sedan släpper `route.continue()` dem vidare till det riktiga test-API:t. Vid testfel släpper `finally` också de väntande anropen och tar bort resultat från lyckade POST-svar. [BUG-01](bug-report.md#bug-01--flera-quizresultat-vid-långsamt-api-inl-1)

## Inlämning 2 – Enhets- och integrationstester

| Testfil | Omfattning |
| --- | --- |
| `calculateResult.test.ts` | 5 tester av högsta poäng, likaläge, ett svar, identiska svar och tom lista. |
| `validateCommentInput.test.ts` | 8 tester av författarnamn och kommentarstext, inklusive längdgränser, blanksteg och fel typ på författaren. |
| `validateAnswers.test.ts` | 3 tester av kända och okända ID:n och fel från `getCharacterIds`, som ersätts med `vi.fn()`. |
| `questionsApi.test.ts` | 2 enhetstester av den isolerade funktionen `getQuestions`. En mockad `fetch` returnerar frågor eller HTTP 500. |
| `api.test.ts` | 5 Supertest-tester av databashälsa, skapa och hämta resultat, okända karaktärs-ID:n och kommentarsgränserna 50/51 tecken. Testet sätter databasvariablerna och använder riktig test-MySQL. |

Integrationstesterna rensar skapade resultat och kommentarer i `finally`. BUG-03 upptäcktes i ett enhetstest och gränsen verifierades även genom POST-routen. [BUG-03](bug-report.md#bug-03--längd-på-författarnamn-för-kommentarer-inl-2)

## Inlämning 2 – Mockad E2E för VG

| Fall | Kontroll | Skäl att mocka |
| --- | --- | --- |
| Lyckat svar | `GET /characters` ger två kända hjältar. Båda namnen och exakt två kort visas. | Testet styr vilka hjältar frontend får. |
| HTTP 500 | Första `GET /questions` ger ett fel. Try again gör ett andra anrop, frågan visas och felvyn försvinner. | Testet styr fel och återhämtning utan att stoppa API:t. |
| Tomt svar | `GET /questions` ger `[]`. No questions found visas och Back to start öppnar startsidan. | Testet provar tomläget med databasen intakt. |
| Långsamt svar | Testet väntar på frågeanropet, kontrollerar laddning, släpper Promise-spärren och kontrollerar att frågan visas och laddningstexten försvinner. | Testet bestämmer när svaret får komma. |

Testnamnen beskriver beteendet. `page.route()` fångar anropen och `route.fulfill()` levererar svaren utan kontakt med API:t. Testerna delar typade fixtures för `Character[]` och `Question[]`. Playwright väntar på händelser och kontroller av sidans tillstånd, utan fasta väntetider eller `waitForTimeout`. Tre körningar i rad gav 4/4 med tiderna 11,7, 13,9 och 12,1 sekunder. [Skärmdump från de tre körningarna](screenshots/mocked-e2e-run-x3.png)

## CI och kvalitetssäkring

Jag använder Biome för snabb återkoppling på lintfel i bland annat testfilerna och `playwright.config.ts`. GitHub Actions kör samma kontroller vid PR till `main` och push till `main`. Reglerna för `main` kräver PR och godkänt `Quality checks`. Antalet obligatoriska granskare är noll.

- Problemet med nästlade Biome-konfigurationer upptäcktes i PR #42 och rättades i [PR #44](https://github.com/AlexJCodes/which-dev-hero-are-you-api/pull/44).
- Jag skrev det ursprungliga CI-workflowet med vägledning från ChatGPT. Innan regressionstestet lades till verifierade Codex de sex testerna i en separat Ubuntu-miljö med Node.js 24. En avsiktligt kort timeout gav felkod och skapade en rapport, en skärmbild och en trace. Codex kontrollerade att den tillfälliga databasvolymen togs bort. [PR #47](https://github.com/AlexJCodes/which-dev-hero-are-you-api/pull/47)
- Två CI-försök för BUG-01 stannade före testerna när Docker Hub svarade HTTP 429. CI bytte till Amazon ECR Public via `MYSQL_IMAGE=public.ecr.aws/docker/library/mysql:8.4`. Lokalt används `mysql:8.4` som standard. [CI-försöken](https://github.com/AlexJCodes/which-dev-hero-are-you-api/actions/runs/49896381720) · [Commit 4873d1c](https://github.com/AlexJCodes/which-dev-hero-are-you-api/commit/4873d1c)
- BUG-01 reproducerades i tre lokala körningar. Röd CI gav 6 godkända och 1 misslyckat test och branch protection blockerade merge. Fixen gav 7 godkända på 6,7 sekunder med samma regressionstest. Båda körningarna laddade upp rapporten och tog bort testdatabasens volym. [Röd CI](https://github.com/AlexJCodes/which-dev-hero-are-you-api/actions/runs/49897909652) · [Grön CI](https://github.com/AlexJCodes/which-dev-hero-are-you-api/actions/runs/50039356191) · [PR #48](https://github.com/AlexJCodes/which-dev-hero-are-you-api/pull/48)
- I PR #50 kör samma CI-jobb lint, backendbygge, frontendverifiering och `npm test` på Ubuntu med Node.js 24. Jobbet väntar på seedad MySQL, installerar Chromium och kör alla 34 tester. På `05e6abc` passerade 18 enhetstester, 5 integrationstester och 11 E2E-tester (7 med riktigt test-API och 4 med mockade svar). Rapporten och eventuella felbilder och traces laddas upp när de finns, med 14 dagars lagring. Efter körningen tas den tillfälliga databasvolymen bort med `docker compose down -v`. Uppladdning och rensning körs även vid testfel. [Workflow](../../.github/workflows/ci.yml) · [Grön Quality checks för PR #50](https://github.com/AlexJCodes/which-dev-hero-are-you-api/actions/runs/50477877447/job/155753253811)

[Inlämning 1](assignment-1.md) · [Inlämning 2](assignment-2.md) · [AI-logg](ai-log.md)
