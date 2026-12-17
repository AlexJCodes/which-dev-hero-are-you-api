# Inlämningsuppgift 1 – E2E

Deadline: 3 januari 2027 kl. 22.00. Betyg: IG/G.

## Projekt och upplägg

Jag har valt att fortsätta med Which Dev Hero Are You?, ett projekt jag byggt tidigare under utbildningen. Det är ett quiz där man svarar på frågor och får fram vilken typ av utvecklare man är. Man kan även utforska de olika karaktärerna och dela sitt resultat.

Jag tycker att projektet passar bra eftersom det finns flera användarflöden och ett API med en riktig databas. Jag vill framför allt testa att funktionaliteten fungerar för användaren, inte bara att API:t svarar.

Jag använder mitt befintliga publika repo i stället för Classroom50. Enligt uppgiften får jag då betyg men ingen feedback vid rättningen.

## Krav – G

- [x] A1-01 – Ett eget frontendprojekt i ett Git-repo.
- [x] A1-02 – Minst 5 fungerande E2E-tester med Playwright.
- [x] A1-03 – Minst två användarflöden och minst ett negativt testfall.
- [ ] A1-04 – Köra hela testsviten i videon och visa att alla tester går igenom.
- [ ] A1-05 – Hitta och åtgärda en bugg med hjälp av ett test. Visa rött test, åtgärd och grönt test i videon.
- [x] A1-06 – Förklara varför jag valt Playwright.
- [x] A1-07 – Använda minst två kvalitetssäkringstekniker och motivera varför.
- [ ] A1-08 – Använda AI i minst ett moment. Beskriva i README vad jag behövt granska, ändra eller rätta, och ta upp det i videon.
- [ ] A1-09 – Spela in en video på max 5 minuter (helst ca 3–4:30), med kameran på, tydligt ljud och läsbar skärm. Förbereda stödord/manus och repetera minst en gång.
- [ ] A1-10 – Lämna in både video- och repolänk på itslearning. Kontrollera att läraren har åtkomst (publikt repo eller `postmodernistx` som collaborator).

Mål från kursplanen: (1) kvalitetssäkring av kod, (3) användning av testverktyg, (5) genomföra E2E-tester för att hitta och åtgärda buggar.

## Det jag vill visa

Jag valde Playwright för att kunna klicka mig igenom quizet i en riktig webbläsare och kontrollera både vad användaren ser och vilka anrop som skickas. Sviten har sju tester och täcker bland annat quizet, Explore Heroes och en ogiltig resultatlänk som ger HTTP 404. Jag valde Biome för att få snabb återkoppling på lintfel i TypeScript och GitHub Actions för att köra samma kontroller vid varje PR mot `main`.

Jag reproducerade BUG-01 i tre lokala körningar i rad. I röd CI passerade sex tester och regressionstestet misslyckades. Branch protection blockerade merge. Efter frontendfixen passerade alla sju tester i CI på 6,7 sekunder med samma regressionstest. [BUG-01](bug-report.md#bug-01--flera-quizresultat-vid-långsamt-api-inl-1) · [PR #48](https://github.com/AlexJCodes/which-dev-hero-are-you-api/pull/48)

[Testfall och CI](test-strategy.md) · [Buggrapporter](bug-report.md) · [AI-logg](ai-log.md)

## Redovisning

| Tid | Stödord |
| --- | --- |
| 0:00–0:30 | Vad appen gör. Playwright och varför jag valde det. |
| 0:30–1:30 | Visa 1–2 tester. Kör hela den färdiga testsviten. |
| 1:30–2:30 | Buggen. Rött test, vad som var fel, åtgärd och grönt test. |
| 2:30–3:30 | Röd CI, blockerad merge och grön CI. Varför CI och Biome. |
| 3:30–4:30 | Hur jag arbetat med AI, vad jag behövt kontrollera och vad jag lärt mig. |

Jag har sparat CI-körningarna så att jag kan visa dem direkt i videon. Jag ska fortfarande köra hela E2E-sviten under inspelningen. [Röd CI](https://github.com/AlexJCodes/which-dev-hero-are-you-api/actions/runs/49897909652) · [Grön CI](https://github.com/AlexJCodes/which-dev-hero-are-you-api/actions/runs/50039356191)

Inspelning och inlämning återstår. A1-05 och A1-08 omfattar också det jag ska visa och berätta i videon.
