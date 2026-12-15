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

Jag vill kunna köra testerna utan att de påverkar den publicerade appen eller min utvecklingsdata. Playwright startar en separat frontend på port 5174 och sätter `VITE_API_BASE_URL` till test-API:t på port 3001. Jag startar testdatabasen med Docker Compose innan jag kör Playwright. Playwright väntar på att API:ts hälsokontroll bekräftar att databasen går att nå. Innan tester som skriver data körs kontrollerar jag att API och databas verkligen tillhör testmiljön. Testdata som skapas behöver städas bort utan att påverka andra miljöer. Inga produktionsuppgifter i CI.

## Testfiler

```text
__tests__/
├── e2e/
│   ├── landing.spec.ts
│   ├── explore.spec.ts
│   ├── quiz.spec.ts
│   └── result.spec.ts
├── integration/
│   └── submissions.test.ts
└── unit/
    └── calculateResult.test.ts
```

Playwright letar efter `*.spec.ts` i `__tests__/e2e/`. Det första testet ligger i [landing.spec.ts](../../__tests__/e2e/landing.spec.ts). De övriga filerna är tomma tills jag skriver de planerade testerna. Biome kontrollerar TypeScript-filerna i alla tre mappar och `playwright.config.ts`.

Jag delar upp testen med kommentarerna `Given`, `When` och `Then`. Det hjälper mig att se vilka förutsättningar jag behöver, vilken handling jag testar och vad jag förväntar mig efteråt.

- **Given** beskriver förutsättningarna, till exempel att appen körs eller att testdata finns.
- **When** beskriver vad användaren gör, till exempel att öppna startsidan.
- **Then** innehåller kontrollerna av det förväntade resultatet, till exempel att rubriken och knapparna visas.

## Inlämning 1 – E2E med Playwright

Jag har börjat med ett smoke test för startsidan. Följande testfall är fortfarande planerade.

| ID | Testfall | Förväntat resultat |
| --- | --- | --- |
| E2E-01 | Slutför quiz med namn och kända svar | Rätt namn och hjälte visas, och en resultatlänk skapas. |
| E2E-02 | Försök gå vidare utan att välja svar | Next question är inaktiverad och frågan ändras inte. |
| E2E-03 | Öppna sparad resultatlänk | Samma namn och hjälte visas när länken öppnas eller laddas om. |
| E2E-04 | Explore Heroes och tillbaka | Sex hjältar visas och användaren kan gå tillbaka. |
| E2E-05 | Öppna en ogiltig resultatlänk | Result not found visas och Back to start fungerar. |
| E2E-06 | Upprepade klick medan resultatet sparas | Knappen inaktiveras under inskicket, bara ett POST-anrop skickas och rätt resultat visas. |

De fem första testerna tänker jag köra mot ett riktigt API och vår testdatabas. I E2E-06 vill jag hålla kvar POST-anropet tillfälligt med Playwright för att kunna reproducera [BUG-01](bug-report.md). Anropet släpps sedan vidare till det riktiga test-API:t. Jag vill kontrollera både knappens tillstånd och antal anrop, inte bara att ett resultat visas. Använd en kontrollerad signal i stället för en fast väntetid och se till att anropet alltid släpps även om testet misslyckas.

Om buggen inte går att reproducera väljer jag en annan bugg. Uppgiften tillåter också en avsiktligt införd bugg, men i så fall behöver jag vara tydlig med det.

## CI och kvalitetssäkring

Jag vill använda Biome för linting och GitHub Actions för automatiska kontroller. Det jag tycker är intressant är att kunna visa hur ett test faktiskt hindrar trasig kod från att komma ut i produktion.

1. Rätta problemet med Biome som upptäcktes i PR #42 utan att ändra applikationslogiken.
2. Installera Playwright och skriv de fem första E2E-testerna.
3. Skapa `.github/workflows/ci.yml`. Kör lint, build och E2E med Chromium på Ubuntu vid PR mot `main` och push till `main`. Installera med `npm ci` och starta en separat testdatabas från schema och seed. Spara Playwright-rapport vid fel.
4. Få en grön körning på `main` innan jag aktiverar branch protection. Kräv PR och gröna CI-kontroller utan admin-bypass. Eftersom det är ett individuellt projekt vill jag inte kräva en extra mänsklig reviewer.
5. Skapa en PR för BUG-01 med ett test som blir rött. Kontrollera att det faktiskt är testet som misslyckas och att GitHub blockerar merge. Spara bevis och länkar.
6. Rätta applikationskoden utan att ändra testets förväntade beteende. Kör lokalt och i CI igen. Merga först när kontrollerna passerar.
7. Bygg vidare på samma CI i inlämning 2.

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
