# Inlämningsuppgift 1 – E2E

## Projekt och upplägg

Jag har valt att fortsätta med Which Dev Hero Are You?, ett projekt jag byggt tidigare under utbildningen. Det är ett quiz där man svarar på frågor och får fram vilken typ av utvecklare man är. Man kan även utforska de olika karaktärerna och dela sitt resultat.

Jag tycker att projektet passar bra eftersom det finns flera användarflöden och ett API med en riktig databas. Jag testade både vad användaren ser och vilka anrop webbläsaren skickar.

## Krav – G

- [x] A1-01 – Ett eget frontendprojekt i ett Git-repo.
- [x] A1-02 – Minst 5 fungerande E2E-tester med Playwright.
- [x] A1-03 – Minst två användarflöden och minst ett negativt testfall.
- [ ] A1-04 – Alla sju tester har passerat lokalt och i CI. Det återstår att köra och visa hela sviten i videon.
- [ ] A1-05 – BUG-01 är reproducerad och fixad. Visa rött test, åtgärd och grönt test i videon.
- [x] A1-06 – Förklara varför jag valt Playwright.
- [x] A1-07 – Använda minst två kvalitetssäkringstekniker och motivera varför.
- [ ] A1-08 – AI-stödet och refaktoreringen jag valde bort beskrivs i README. Ta även upp det i videon.
- [ ] A1-09 – Spela in en video på max 5 minuter (helst ca 3–4:30), med kameran på, tydligt ljud och läsbar skärm. Förbereda stödord/manus och repetera minst en gång.
- [ ] A1-10 – Lämna in både video- och repolänk på itslearning. Repot är publikt. Kontrollera även att läraren kan öppna videon.

Mål från kursplanen: (1) kvalitetssäkring av kod, (3) användning av testverktyg, (5) genomföra E2E-tester för att hitta och åtgärda buggar.

## Det testerna visar

Jag valde Playwright för att kunna klicka mig igenom quizet i en riktig webbläsare och kontrollera både vad användaren ser och vilka anrop som skickas. Inlämning 1 omfattar sju tester med lokalt API och seedad test-MySQL. De täcker startsidan, Explore Heroes, ett slutfört quiz och en sparad resultatlänk. Negativa fall är att försöka gå vidare utan att svara och att öppna en ogiltig resultatlänk som ger HTTP 404. Dubbelklick vid ett väntande inskick täcks av regressionstestet för BUG-01. Den aktuella Playwright-sviten innehåller även fyra mockade tester för inlämning 2, så `npm run test:e2e` kör totalt 11. [De sju testfallen i README](../../README.md#assignment-1--e2e-testing) · [Kommando för bara inlämning 1](../../README.md#running-tests)

Jag valde Biome för att få snabb återkoppling på lintfel i TypeScript och GitHub Actions för att köra samma kontroller vid varje PR mot `main`. Jag reproducerade BUG-01 i tre lokala körningar i rad. I röd CI passerade sex tester och regressionstestet misslyckades. Branch protection blockerade merge. Efter frontendfixen passerade alla sju tester i CI på 6,7 sekunder med samma regressionstest. PR #48 är mergad. [BUG-01 och fixens begränsningar](bug-report.md#bug-01--flera-quizresultat-vid-långsamt-api-inl-1) · [PR #48](https://github.com/AlexJCodes/which-dev-hero-are-you-api/pull/48)

Jag valde vad jag ville testa och vilka resultat jag förväntade mig. Jag skrev testerna tillsammans med ChatGPT och körde dem själv. Codex granskade implementationen och föreslog en refaktorering som jag tyckte blev onödigt komplicerad. Jag återgick till den enklare strukturen och behöll rensningen av testresultat och den gemensamma API-adressen. [AI-logg](ai-log.md) · [Teststrategi](test-strategy.md)

## Redovisning

- Vad appen gör. Playwright och varför jag valde det.
- Visa 1–2 tester. Kör alla sju tester för inlämning 1.
- Buggen. Rött test, vad som var fel, åtgärd och grönt test.
- Röd CI, blockerad merge och grön CI. Varför CI och Biome.
- Hur jag arbetat med AI, vad jag behövt kontrollera och vad jag lärt mig.

Jag har sparat CI-körningarna så att jag kan visa dem direkt i videon. Jag ska fortfarande köra hela sviten för inlämning 1 under inspelningen. [Röd CI](https://github.com/AlexJCodes/which-dev-hero-are-you-api/actions/runs/49897909652) · [Grön CI](https://github.com/AlexJCodes/which-dev-hero-are-you-api/actions/runs/50039356191)
