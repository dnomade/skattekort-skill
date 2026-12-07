# Skattekortet: begreper og hvor ting står

Les denne når brukeren spør om noe annet enn tallene, eller bruker ord du må tolke.

## Begreper

- **Skattekort**: Skatteetatens beregning av hvor mye arbeidsgiver eller Nav skal trekke. Det bygger på tallene Skatteetaten har (ofte fra skattemeldingen to år tilbake) og det brukeren selv har lagt inn.
- **Tabelltrekk**: trekk etter en trekktabell, for eksempel 8100. Tabellnummeret i 8000-serien sier omtrent hvor store fradrag som er bygget inn. Brukes av hovedarbeidsgiveren for fast lønn. Det trekkes ikke skatt i desember og halv skatt i juni, så tabellen dekker årsskatten på 10,5 måneder.
- **Prosenttrekk**: et fast prosenttrekk som står på skattekortet. Brukes på inntekt som ikke går etter tabell, for eksempel hos arbeidsgiver nummer to, og på feriepenger og ytelser som ikke er tabellbelagt.
- **Frikort**: ingen trekk opp til et beløp. Gjelder personer med lav inntekt, typisk studenter og ungdom. Beløpsgrensen fastsettes hvert år.
- **Restskatt**: årsskatten ble høyere enn det som ble trukket. Det legges til renter på restskatt, og jo tidligere skattekortet rettes, jo mindre blir restskatten.
- **Penger tilbake**: det ble trukket mer enn årsskatten. Ingen renter å tjene på det for brukeren, så målet er et trekk som er så nær årsskatten som mulig.
- **Forskuddsskatt**: for næringsdrivende, som betaler selv fire ganger i året. Veilederen dekker ikke dette.

## Feltene på «Endre skattekort»

Skillens `hendelser` gir feltnavnene slik veilederen bruker dem. Brukeren finner dagens tall på skatteetaten.no under «Skattekort», og endrer dem under «Endre skattekort» etter innlogging med ID-porten. Arbeidsgiver får det nye skattekortet automatisk, og endringen gjelder fra neste lønnskjøring.

## Hvor du finner mer

- Satser og grenser for et år: `node scripts/skattekort.mjs regler ÅR`. Hver verdi har dokument, paragraf, ledd og sitatet den står i.
- Lovteksten: lovdata.no (skatteloven, folketrygdloven, skattebetalingsloven, Stortingets skattevedtak for året).
- Skatteetatens forklaringer og veiledere: skatteetaten.no, særlig sidene om skattekort og Skatte-ABC.
- Spørsmål veilederen ikke dekker: søk på skatteetaten.no og lovdata.no og oppgi kilden. Gjett ikke på satser.
