# Inlämningsuppgift 2 – Enhets- och integrationstester

Deadline: 3 januari 2027 kl. 22.00. Betyg: IG/G/VG.

## Projekt och upplägg

Jag fortsatte med samma projekt och testdatabas som i inlämning 1. Jag lade till Vitest i en separat commit, använde Supertest för att prova Express med MySQL och byggde vidare på Playwright med fyra mockade webbläsartester. Jag använder mitt publika repo. Enligt instruktionerna ges då endast betyg vid rättningen. [Vitest-commit](https://github.com/AlexJCodes/which-dev-hero-are-you-api/commit/76eb49f) · [PR #50](https://github.com/AlexJCodes/which-dev-hero-are-you-api/pull/50)

Mål från kursplanen: (2) testautomatisering med enhets- och integrationstester, (4) mockning i tester, (6) använda enhets- och integrationstester för att upptäcka och åtgärda buggar.

## Krav – G

- [x] A2-G01 – Git-repo med ett projekt som innehåller logik och API-anrop.
- [x] A2-G02 – Minst 5 fungerande enhetstester med normala fall och gränsfall. Alla 18 passerade.
- [x] A2-G03 – Minst 3 fungerande integrationstester där flera delar samverkar. Alla 5 passerade med Express, validering, repositories och lokal test-MySQL.
- [x] A2-G04 – Minst en mockad funktion. Testerna för `validateAnswers` ersätter `getCharacterIds` med `vi.fn()`.
- [x] A2-G05 – Minst ett mockat API-anrop. `questionsApi.test.ts` ersätter `fetch` och kan köras utan externa servrar.
- [x] A2-G06 – Alla tester kan köras med ett enda kommando och är gröna. `npm test` gav 34/34 lokalt och i CI.
- [x] A2-G07 – Minst en bugg hittas med ett test och åtgärdas. README visar regressionstestet för BUG-03, rött och grönt utfall, orsak och fix.
- [x] A2-G08 – README innehåller testkommandon och alla tio testfiler i en tabell med fyra kolumner för testfil, typ, vad som testas och vad som mockas.
- [x] A2-G09 – [Min reflektion i README](../../README.md#ai-assistance-and-reflection) innehåller tio meningar om när mockning passar, när en riktig integration passar bättre och hur jag använt och granskat AI.
- [x] A2-G10 – Skärmdumpar med 18 gröna enhetstester och 5 gröna integrationstester visas direkt i README. Båda sviterna syns i samma bild.
- [x] A2-G11 – All testkod finns på GitHub i det publika repot på grenen `test/vitest-setup` i [PR #50](https://github.com/AlexJCodes/which-dev-hero-are-you-api/pull/50).
  - [ ] Publicera även den slutliga dokumentationen och de fem skärmdumparna på GitHub inför inlämningen.
- [ ] A2-G12 – Länkar till repo och live-sida ska lämnas in på itslearning.

## Krav – VG

- [ ] A2-V01 – Samtliga G-krav är uppfyllda. Se återstående punkter ovan.
- [x] A2-V02 – Fyra fungerande E2E-tester med mockade nätverksanrop.
- [x] A2-V03 – Testerna täcker lyckat svar, HTTP 500 och återhämtning, tomt svar och ett kontrollerat långsamt svar.
- [x] A2-V04 – Testerna använder inga fasta `sleep` eller `waitForTimeout`. Tre körningar i rad gav 4/4 och visas i README.
- [x] A2-V05 – Testerna har beskrivande namn och använder typade testdata. Frågedatan återanvänds i testerna för återhämtning och laddning.
- [x] A2-V06 – README motiverar varför vart och ett av de fyra fallen mockas.
- [ ] A2-V07 – [AI-loggen](ai-log.md) visar hur jag skrev och verifierade testerna och vilka förslag jag anpassade eller valde bort. Min egen genomgång där jag förklarar varje test återstår.

## Resultat och underlag

| Svit | Kommando | Godkända |
| --- | --- | ---: |
| Enhet | `npm run test:unit` | 18/18 |
| Integration | `npm run test:integration` | 5/5 |
| E2E med riktiga testanrop och mockade anrop | `npm run test:e2e` | 11/11 |
| Endast mockad E2E, ingår i raden ovan | `npm run test:e2e:mocked` | 4/4 i tre körningar |
| Alla sviter | `npm test` | 34/34 |

CI-jobbet `Quality checks` på Ubuntu med Node.js 24 passerade med 18 enhetstester, 5 integrationstester och 11 Playwright-tester. Skärmdumpen från den kombinerade lokala körningen visar samma resultat. [CI för PR #50](https://github.com/AlexJCodes/which-dev-hero-are-you-api/actions/runs/50477877447/job/155753253811) · [Resultat i README](../../README.md#final-test-results)

Jag reproducerade BUG-03 med 15 godkända och ett misslyckat enhetstest. Efter fixen passerade alla 16 dåvarande enhetstester. De två testerna med mockad `fetch` tillkom därefter. Supertest-testerna bekräftar HTTP 201 för 50 tecken och HTTP 400 för 51 tecken. BUG-02 sköts upp. [BUG-03 och commits](bug-report.md#bug-03--längd-på-författarnamn-för-kommentarer-inl-2)

README visar mockmotiven och skärmdumpen med tre gröna körningar. Playwright svarar direkt på de mockade anropen. Den gemensamma konfigurationen startar fortfarande lokalt API och frontend och kräver lokal test-MySQL. [Testtabell](../../README.md#test-table) · [Mockad E2E](../../README.md#mocked-e2e-tests-for-vg) · [Teststrategi](test-strategy.md)
