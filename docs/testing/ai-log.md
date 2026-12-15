# Arbetet med AI

Jag vill framför allt använda den här kursen för att lära mig att skriva och förstå tester själv. Samtidigt tycker jag det är intressant att undersöka vilka delar AI kan hjälpa mig med och vad jag behöver kontrollera på egen hand.

Tanken är att jag själv bestämmer vad som ska testas och vilket resultat jag förväntar mig. AI kan sedan hjälpa till att granska testet, föreslå gränsfall och hjälpa mig förstå felmeddelanden. Jag vill även använda Codex för att sätta upp CI, men själv förstå och kontrollera vad som händer när det körs.

## Det jag gjort hittills

| Moment | Hur jag använt AI | Min kontroll |
| --- | --- | --- |
| Databas och miljö | Codex satte upp lokal MySQL via Docker och dokumenterade miljöerna i [PR #42](https://github.com/AlexJCodes/which-dev-hero-are-you-api/pull/42). | Jag startade appen lokalt, skapade TiDB-databasen, importerade data och konfigurerade Render. Jag kontrollerade att appen fungerade lokalt och live. |
| Kodgranskning | ChatGPT gick igenom projektet och föreslog tre möjliga buggar och testfall. | Jag valde vilka problem jag vill gå vidare med. De behöver fortfarande bekräftas med tester. |
| Planering och dokumentation | Jag diskuterade krav och teststrategi med ChatGPT och fick hjälp att ta fram och formulera Markdown-dokumenten. | Jag har valt projekt, ambitionsnivå, arbetsordning och CI-demonstration. Dokumenten är arbetsutkast som jag går igenom mot uppgiftsinstruktionerna. |

## Det jag vill undersöka

När jag skrivit mina första tester vill jag be AI ta fram ett eget testförslag och jämföra det med mitt. Det jag framför allt vill undersöka är om testet faktiskt kontrollerar rätt beteende och om det fortfarande skulle kunna gå igenom trots en bugg. Jag vill även jämföra selectors, assertions och hur väntan på API-svar hanteras.

För CI vill jag kontrollera att workflow använder en separat testdatabas, att rätt tester körs och att en röd körning faktiskt blockerar merge.

## Anteckningar under arbetet

För varje AI-moment som är relevant för testningen skriver jag kort:

- Vad jag ville ha hjälp med och vilket verktyg jag använde.
- Vad AI föreslog eller gjorde.
- Hur jag själv kontrollerade resultatet.
- Vad jag behövde ändra, rätta eller valde bort och varför.
- Resultat, testfil, commit eller PR.

Jag fyller sedan på README med ett konkret exempel från E2E-arbetet och min reflektion för inlämning 2 (5–10 meningar om mockning och AI). Jag vill utgå från vad som faktiskt hände, inte hitta på problem med AI-koden i efterhand.
