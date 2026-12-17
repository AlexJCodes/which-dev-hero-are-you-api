# Arbetet med AI

Jag vill framför allt använda den här kursen för att lära mig att skriva och förstå tester själv. Samtidigt tycker jag det är intressant att undersöka vilka delar AI kan hjälpa mig med och vad jag behöver kontrollera på egen hand.

Tanken är att jag själv bestämmer vad som ska testas och vilket resultat jag förväntar mig. AI kan sedan hjälpa till att granska testet, föreslå gränsfall och hjälpa mig förstå felmeddelanden.

## Det jag gjort hittills

| Moment | Hur jag använt AI | Min kontroll |
| --- | --- | --- |
| Databas och miljö | Codex satte upp lokal MySQL via Docker och dokumenterade miljöerna i [PR #42](https://github.com/AlexJCodes/which-dev-hero-are-you-api/pull/42). | Jag startade appen lokalt, skapade TiDB-databasen, importerade data och konfigurerade Render. Jag kontrollerade att appen fungerade lokalt och live. |
| Kodgranskning | ChatGPT gick igenom projektet och föreslog tre möjliga buggar och testfall. | Jag valde vilka problem jag ville gå vidare med. För BUG-01 kontrollerade jag att dubbelklicket gav två POST-anrop i tre lokala körningar i rad. [BUG-01](bug-report.md#bug-01--flera-quizresultat-vid-långsamt-api-inl-1) |
| Planering och dokumentation | Jag diskuterade krav och teststrategi med ChatGPT och fick hjälp att ta fram och formulera Markdown-dokumenten. | Jag har valt projekt, ambitionsnivå, arbetsordning och CI-demonstration. Dokumenten är arbetsutkast som jag går igenom mot uppgiftsinstruktionerna. |
| Playwright och första smoke testet | Jag använde ChatGPT som stöd när jag installerade och konfigurerade Playwright och skrev [testet för startsidan](../../__tests__/e2e/landing.spec.ts). | Jag gjorde installationen själv och körde testet lokalt i headless, headed och UI-läge. |
| Granskning av Playwright | Codex gick igenom testmiljön, konfigurationen och smoke testet. Granskningen visade att Biome hoppade över testfilerna och att ett exporterat `DB_PASSWORD` kunde gå före lösenordet i `.env.test`. Codex uppdaterade konfigurationen och dokumentationen och körde testet i headless Chromium. | Jag kan jämföra ändringarna med min egen körning och gå igenom hur test-API:t och testdatabasen väljs. |
| Granskning av de sex E2E-testerna | Jag använde ChatGPT som stöd för att skriva och förstå E2E-testerna. Codex granskade sedan de sex fungerande testerna och gjorde en refaktorering. | Alla tester gick igenom. Jag tyckte att den första versionen var onödigt komplicerad, så jag valde bort den och bad Codex återställa min ursprungliga teststruktur. Jag valde att behålla rensningen av sparade resultat och en gemensam adress för test-API:t. Den förenklade versionen gav 6/6 godkända tester tre gånger i rad. Codex verifierade också rensningen vid två avsiktliga testfel, ett i varje test som sparar ett resultat. |
| CI med GitHub Actions | Jag skrev [workflowet](../../.github/workflows/ci.yml) själv med vägledning från ChatGPT och gick igenom vad varje steg gör. Codex granskade workflowet och verifierade kommandona lokalt i en separat Ubuntu-miljö med Node.js 24. | Jag godkände tre ändringar efter granskningen. Codex stängde av sparade checkout-uppgifter, låste actions till verifierade commit-SHA:n och gjorde saknade rapportfiler synliga som en varning. Resultaten från GitHubs runners visas i [GitHub Actions](https://github.com/AlexJCodes/which-dev-hero-are-you-api/actions). |
| Dokumentation av BUG-01 | Jag bad Codex jämföra dokumentationen med koden, commit-historiken och CI-körningarna i PR #48. | Jag hade redan själv formulerat orsaken, lösningen och begränsningen i buggrapporten. Jag bad Codex behålla min text och komplettera där det behövdes. [PR #48](https://github.com/AlexJCodes/which-dev-hero-are-you-api/pull/48) |

## Det jag vill undersöka

När jag jämför ett AI-förslag med mitt eget test vill jag titta på selectors, assertions och hur testet väntar på API-svar. För BUG-01 kunde jag se att kontrollen av antalet POST-anrop fångade buggen genom att samma test blev rött före fixen och grönt efter den.

I röd CI för BUG-01 startade testdatabasen, regressionstestet misslyckades och branch protection blockerade merge. De tidigare försöken med HTTP 429 stannade redan när databasen skulle starta. [Röd CI](https://github.com/AlexJCodes/which-dev-hero-are-you-api/actions/runs/49897909652)

## Anteckningar under arbetet

För varje AI-moment som är relevant för testningen skriver jag kort:

- Vad jag ville ha hjälp med och vilket verktyg jag använde.
- Vad AI föreslog eller gjorde.
- Hur jag själv kontrollerade resultatet.
- Vad jag behövde ändra, rätta eller valde bort och varför.
- Resultat, testfil, commit eller PR.

I README beskriver jag varför jag valde bort den första testrefaktoreringen och vilka delar jag behöll. Min reflektion för inlämning 2 (5–10 meningar om mockning och AI) skriver jag efter att ha arbetat med de testerna. Jag vill utgå från vad som faktiskt hände, inte hitta på problem med AI-koden i efterhand.
