# Johans punkter

## Hur bilduppladdning fungerar

### Vad

När du laddar upp en bild kontrollerar API:et först att turen finns och att du äger den. Därefter skickar API:et bilden till en Azure Function (`process-image`).

Det kallas serverless (kod som körs utan att vi själva sköter en server). Azure startar funktionen när ett anrop kommer och stänger av den när ingen använder den.

Funktionen använder `sharp` för att skapa åtta bildvarianter i AVIF-format. När bearbetningen är klar sparar API:et de färdiga varianterna.

### Vårt val

Vi flyttade bildbehandlingen från API:et till en separat funktion. Tidigare kunde stora bilder använda så mycket minne att hela appen slutade svara.

Funktionen kan skalas upp separat, så vi behöver inte bygga ut API:et för att hantera fler uppladdningar. Den kostar dessutom bara när den används.

Det här är skuld 9 i [debt.md](../debt.md).

För att testa förbättringen gjorde vi tio samtidiga uppladdningar lokalt i Docker. Före flytten tog det i median 1 215 ms för `/api/health` att svara. Efter flytten sjönk tiden till 25 ms.

Hela beslutet finns dokumenterat i [serverless.md](../decisions/serverless.md).

### Ett alternativ

Vi valde bort Serverless Framework, ett verktyg som publicerar funktioner åt oss hos olika molnleverantörer. Vi har inte provat det. Stödet för Azure kommer från ett separat tillägg (en insticksmodul), och tilläggets repo arkiverades den 9 december 2024. Det tar alltså inte emot några ändringar och underhålls inte längre.

Verktyget hade passat om vi hade flera funktioner eller ville byta leverantör utan att skriva om hur vi publicerar. Vi har en funktion och en leverantör.

### Priset vi betalar

Bildbehandlingen tar cirka 19 sekunder per bild. Därför tar en bilduppladdning omkring 20 sekunder.

Funktionen stängs av när den inte används. Vi har inte sett någon märkbar skillnad mellan en kall och en varm start, men underlaget är begränsat: vi har bara två varma anrop att jämföra med.

Bilderna sparas fortfarande på API:ets disk. Eftersom stagingmiljön saknar beständig lagring försvinner bilderna när API:et startas om.

Dessutom är delar av koden specifika för Azure. Om vi skulle byta molnleverantör behöver vi skriva om anropshanteraren, funktionsskriptet och pipelinejobbet.
