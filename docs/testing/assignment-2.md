# Inlämningsuppgift 2 – Enhets- och integrationstester

Deadline: 3 januari 2027 kl. 22.00. Betyg: IG/G/VG.

## Projekt och upplägg

Jag fortsätter med samma projekt och testdatabas som i inlämning 1. När inlämning 1 är klar vill jag bygga vidare på E2E-testerna och CI-flödet därifrån.

I den här uppgiften vill jag gå lite djupare i logiken. Det jag framför allt vill testa är hur quizresultatet räknas fram, hur vi validerar indata och hur frontend och API hanterar olika svar. Jag vill också förstå när det är bättre att mocka ett anrop än att använda en riktig databas eller server.

Jag använder mitt publika repo. Enligt instruktionerna ges då endast betyg vid rättningen.

Mål från kursplanen: (2) testautomatisering med enhets- och integrationstester, (4) mockning i tester, (6) använda enhets- och integrationstester för att upptäcka och åtgärda buggar.

## Krav – G

- [x] A2-G01 – Git-repo med ett projekt som innehåller logik och API-anrop.
- [ ] A2-G02 – Minst 5 fungerande enhetstester med både normala fall och gränsfall (t.ex. tomma eller felaktiga värden).
- [ ] A2-G03 – Minst 3 fungerande integrationstester där flera delar samverkar.
- [ ] A2-G04 – Minst en mockad funktion, t.ex. `vi.fn()`.
- [ ] A2-G05 – Minst ett mockat API-anrop, t.ex. mockad `fetch`. Testerna som mockar API:t ska inte bero på externa servrar.
- [ ] A2-G06 – Alla tester kan köras med ett enda kommando och är gröna. Jag planerar ett gemensamt `npm test` även för E2E när miljön är förberedd.
- [ ] A2-G07 – Minst en bugg hittas med ett test och åtgärdas. Misslyckat test, orsak och fix beskrivs i README.
- [ ] A2-G08 – README innehåller kommandon för enhets-, integrations- och eventuella E2E-tester samt en testtabell enligt mallen i uppgiften.
- [ ] A2-G09 – Reflektion på 5–10 meningar i README: när mockning passar, när den inte passar och hur jag använt AI.
- [ ] A2-G10 – Skärmdumpar på genomkörda gröna enhets- och integrationstestsviter i README.
- [ ] A2-G11 – All kod är committad och pushad. Kontrollera att det lokala arbetet syns på GitHub och att läraren har åtkomst (publikt repo och/eller `postmodernistx` som collaborator).
- [ ] A2-G12 – Länkar till både repo och live-sida inlämnade på itslearning.

## Krav – VG

- [ ] A2-V01 – Samtliga G-krav är uppfyllda.
- [ ] A2-V02 – Minst 4 E2E-tester med mockade nätverksanrop.
- [ ] A2-V03 – Mockade tester täcker success, HTTP 500, tomt svar och långsamt svar och/eller timeout.
- [ ] A2-V04 – Inga fasta `sleep` eller `waitForTimeout`. Samma resultat vid tre körningar i rad, dokumenterat med faktiska körningar.
- [ ] A2-V05 – Testerna är välstrukturerade, har beskrivande namn och återanvänder t.ex. fixtures, delad mock-data eller page objects.
- [ ] A2-V06 – Motivera i README varför varje mockat fall testas med mockning i stället för ett riktigt API.
- [ ] A2-V07 – Självständigt arbete. Jag ska kunna förklara varje test och visa hur jag granskat och anpassat eventuell AI-hjälp.

## Arbetsordning

Jag tänker installera Vitest när inlämning 1 är klar och göra en separat commit när testverktyget fungerar (t.ex. `test: add test framework`). Uppgiften föreslår också en separat commit för projektets grund i Classroom50. Eftersom jag återanvänder ett eget repo finns den befintliga projektstrukturen redan i Git-historiken.

Jag börjar med några mindre funktioner och gränsfall. Därefter går jag över till integrationstester, mockning av funktioner och API-anrop. Till sist skriver jag de fyra mockade E2E-testerna för VG och lägger till de nya testerna i CI.

Se [teststrategin](test-strategy.md) för planerade tester och [BUG-02](bug-report.md#bug-02--blanksteg-som-användarnamn-inl-2) och [BUG-03](bug-report.md#bug-03--längd-på-författarnamn-för-kommentarer-inl-2) för de två valideringsproblem jag vill undersöka. Inga av dem är ännu bekräftade genom körda tester.

## Testtabell och resultat

Jag använder följande kolumner i README enligt uppgiftens mall. Tabellen fylls med faktiska testfiler, typ, beteende och mockning när testerna är skrivna.

| Testfil | Typ | Vad testas | Vad mockas |
| --- | --- | --- | --- |
| Fylls i när testerna finns | Enhet / Integration / E2E (VG) | Faktiskt testfall | Inget eller konkret beroende |

I README lägger jag även in buggens röda och gröna utfall, skärmdumpar på båda gröna testsviterna, de tre VG-körningarna och min reflektion. Detaljer och länkar till PR:er sparas i underdokumenten.
