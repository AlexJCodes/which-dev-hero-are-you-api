# Inlämningsuppgift 1 – E2E

Deadline: 3 januari 2027 kl. 22.00. Betyg: IG/G.

## Projekt och upplägg

Jag har valt att fortsätta med Which Dev Hero Are You?, ett projekt jag byggt tidigare under utbildningen. Det är ett quiz där man svarar på frågor och får fram vilken typ av utvecklare man är. Man kan även utforska de olika karaktärerna och dela sitt resultat.

Jag tycker att projektet passar bra eftersom det finns flera användarflöden och ett API med en riktig databas. Jag vill framför allt testa att funktionaliteten fungerar för användaren, inte bara att API:t svarar.

Jag använder mitt befintliga publika repo i stället för Classroom50. Enligt uppgiften får jag då betyg men ingen feedback vid rättningen.

## Krav – G

- [x] A1-01 – Ett eget frontendprojekt i ett Git-repo.
- [ ] A1-02 – Minst 5 fungerande E2E-tester med Playwright.
- [ ] A1-03 – Minst två användarflöden och minst ett negativt testfall.
- [ ] A1-04 – Köra hela testsviten i videon och visa att alla tester går igenom.
- [ ] A1-05 – Hitta och åtgärda en bugg med hjälp av ett test. Visa rött test, åtgärd och grönt test i videon.
- [ ] A1-06 – Förklara varför jag valt Playwright.
- [ ] A1-07 – Använda minst två kvalitetssäkringstekniker och motivera varför.
- [ ] A1-08 – Använda AI i minst ett moment. Beskriva i README vad jag behövt granska, ändra eller rätta, och ta upp det i videon.
- [ ] A1-09 – Spela in en video på max 5 minuter (helst ca 3–4:30), med kameran på, tydligt ljud och läsbar skärm. Förbereda stödord/manus och repetera minst en gång.
- [ ] A1-10 – Lämna in både video- och repolänk på itslearning. Kontrollera att läraren har åtkomst (publikt repo eller `postmodernistx` som collaborator).

Mål från kursplanen: (1) kvalitetssäkring av kod, (3) användning av testverktyg, (5) genomföra E2E-tester för att hitta och åtgärda buggar.

## Det jag vill visa

Jag vill använda Playwright för att testa de viktigaste flödena i en riktig webbläsare. Utöver detta vill jag använda Biome och GitHub Actions för att kontrollera koden automatiskt. Tanken är att en PR inte ska kunna mergas till `main` om testerna inte går igenom.

Jag vill undersöka vad som händer om användaren klickar flera gånger på Reveal my hero när API:t svarar långsamt. Om testet bekräftar buggen kan jag visa hela kedjan från rött test i CI till en fix och en godkänd merge. Se [BUG-01](bug-report.md#bug-01--flera-quizresultat-vid-långsamt-api-inl-1).

[Testfall och CI](test-strategy.md) · [Buggrapporter](bug-report.md) · [AI-logg](ai-log.md)

## Redovisning

| Tid | Stödord |
| --- | --- |
| 0:00–0:30 | Vad appen gör. Playwright och varför jag valde det. |
| 0:30–1:30 | Visa 1–2 tester. Kör hela den färdiga testsviten. |
| 1:30–2:30 | Buggen. Rött test, vad som var fel, åtgärd och grönt test. |
| 2:30–3:30 | Röd CI, blockerad merge, grön CI och merge. Varför CI och Biome. |
| 3:30–4:30 | Hur jag arbetat med AI, vad jag behövt kontrollera och vad jag lärt mig. |

Jag sparar länkarna till de faktiska CI-körningarna innan inspelningen så att jag inte behöver vänta på GitHub Actions i videon. Hela den färdiga E2E-sviten ska däremot köras under inspelningen.

Video och länkar till testresultat läggs till när arbetet är klart.
