---
title: "Performance"
description: "Webbprestanda och mätbar webbkvalitet för Utpost (även kallat prestandabudget): hur användarna upplever webbplatsen på små och stora skärmar, och hur webbplatsen presterar innan och efter punktinsatser för prestandahöjning. Innehåller mätningar från Lighthouse, gjorda med Lighthouse CI."
created: "2026-11-30"
published_date: "-"
last_modified_date: "-"
version: "1"
---

## Accepterad lägstanivå

Vi har bestämt att vi ska vara "gröna på allt", det vill säga ha minst 90 poäng i varje kategori.

- Prestanda (performance) är ett hårt krav (`error`). Mätningen misslyckas om poängen eller något av de fem måtten ligger under gränsen
- Tillgänglighet (accessibility), bästa praxis (best practices) och SEO (search engine optimization, eller "sökmotoroptimering" på svenska) är mjuka krav (`warn`). Ligger poängen under 90 får vi bara en varning

Vårt mätskript redovisar även antal anrop och hur mycket data varje sida hämtar, uppdelat på typ av resurs (se [Övriga mätningar](#övriga-mätningar)). De siffrorna ger ingen poäng, men visar vad vi kan förbättra utöver kraven.

## Vad vi mäter

### Prestanda

#### First Contentful Paint (FCP)

First Contentful Paint (FCP) mäter hur lång tid det tar från att användaren öppnar sidan tills webbläsaren visar det första innehållet, till exempel text, en bild eller en SVG-grafik.

Godkänt resultat på mobil: max 1,8 sekunder.

#### Largest Contentful Paint (LCP)

Largest Contentful Paint (LCP) mäter hur lång tid det tar tills det största elementet på sidan, till exempel en bild eller ett textstycke, syns på skärmen. Tiden räknas från att användaren öppnar sidan tills elementet är fullt synligt.

Godkänt resultat på mobil: max 2,5 sekunder.

#### Total Blocking Time (TBT)

Total Blocking Time (TBT) mäter hur länge sidans huvudtråd (main thread) är blockerad av långa uppgifter. När huvudtråden är upptagen kan sidan inte reagera på användarens interaktioner, till exempel klick och tangenttryckningar.

Godkänt resultat på mobil: max 200 millisekunder.

#### Cumulative Layout Shift (CLS)

Cumulative Layout Shift (CLS) mäter hur stabil sidan ser ut. Ju oftare och ju mer innehållet flyttar sig oväntat medan sidan laddas eller används, desto högre blir värdet.

Godkänt resultat på mobil: max 0,1.

#### Speed Index

Speed Index mäter hur snabbt innehållet blir synligt på sidan medan den laddas. Resultatet anges i sekunder, där ett lägre värde innebär att sidan upplevs som snabbare.

Godkänt resultat på mobil: max 3,4 sekunder.

### Tillgänglighet

Tillgänglighet mäter om webbplatsen följer standarder för tillgänglighet på webben, bland annat WCAG (Web Content Accessibility Guidelines, riktlinjer för tillgängligt webbinnehåll). Mätningen är automatisk och täcker bara en del av kraven.

### Bästa praxis

Bästa praxis mäter om webbplatsen följer moderna standarder för säker och användarvänlig webbutveckling. Poängen hjälper dig att hitta brister som JavaScript-fel, osäkra anslutningar och olämpliga behörighetsförfrågningar.

### SEO

SEO-poängen visar om webbsidorna har tekniska problem som kan göra dem svårare att hitta i sökresultaten, till exempel saknade metataggar, problem med genomsökning och brister i mobilanpassningen.

### Övriga mätningar

- Dokument: HTML-filen som hämtas först
- JavaScript: all JavaScript som hämtas
- Stilmallar (CSS): all CSS som hämtas
- Bilder: bildfiler
- Media: video- och ljudfiler
- Typsnitt: typsnittsfiler (fontfiler)
- Tredje part: resurser utanför vår domän, de räknas även under sin vanliga typ
- Övrigt: allt som inte passar i de andra typerna, till exempel svar från API:et
- Anrop: antal HTTP-anrop
- Totalt: den totala mängden data som överförs

#### Så tolkar du resultaten

Resurstabellen ger ingen poäng i sig, utan är ett underlag för att undersöka vad som kan förbättras. Den kan hjälpa dig att hitta ytterligare optimeringsmöjligheter när kategorierna redan uppfyller kraven, eller att identifiera vad som behöver åtgärdas när de inte gör det.

Här är några exempel på vad siffrorna kan tyda på:

- Högt värde för `Totalt` eller `JavaScript`: Sidan hämtar mer kod än den behöver, till exempel JavaScript som aldrig används
- Högt antal anrop: Sidan hämtar många små filer som kanske kan slås ihop eller förladdas (`preload`)
- Högt värde för `Bilder`: Bilderna är stora och kan behöva komprimeras eller laddas först när de blir synliga (`lazy loading`)
- Högt värde för `Övrigt`: API:et skickar mer data än vad sidan behöver eller visar

## Så upprepar du mätningen

Mätningen utförs av skriptet [scripts/performance-check.mjs](../scripts/performance-check.mjs). För att köra det behöver Utpost vara igång. Du behöver även en  webbläsare som bygger på Chromium (exempelvis Brave). Lighthouse startar och styr webbläsaren för att mäta sidornas prestanda.

Kör skriptet från projektets rotmapp. Det väntar tills API:et svarar, hämtar en guide och en tur från testdatan och mäter sedan sju sidor, tre gånger vardera:

```sh
npm run performance
```

Lägg till `--quiet` om du bara vill se tabellerna och en rad om hur det gick:

```sh
npm run performance -- --quiet
```

På macOS använder skriptet Brave om du inte har satt `CHROME_PATH`. Använder du Chrome sätter du `CHROME_PATH` till webbläsarens program:

```sh
CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" npm run performance
```

### Rapport

Rapporterna (en HTML-fil och en JSON-fil för varje mätning) hamnar i mappen `.lighthouseci` (ignorerad av Git). Inställningarna för mätningen finns i [lighthouserc.json](../lighthouserc.json). Dessa kommer eventuellt att laddas upp som artefakter (artifacts) i GitHub Actions senare.

### Om mätningen

Dina mätresultat kommer inte att vara exakt desamma som i tabellerna. Datorns processor kan påverka resultatet även när en långsammare processor och nätverksanslutning simuleras. Testdatan slumpas dessutom varje gång databasen fylls på, så guiden och turen som mäts blir inte desamma. Genom att använda medianen av tre mätningar jämnas en del av variationen ut.

## Mätningar gjorda innan optimeringar

### Översikt

Varje sida mättes tre gånger i mobilläge med skärmstorleken från en iPhone SE (tredje generationen), 375 x 667 pixlar (2x pixeltäthet), simulerad långsam 4G (1,6 Mbit/s) och en processor som är fyra gånger långsammare. Tabellen visar medianen (mittenvärdet) av de tre mätningarna, som poäng från 0 till 100. Guidesidan och tursidan är den nyaste publicerade guiden och den senaste turen i testdatan.

| Sida                          | Prestanda | Tillgänglighet | Bästa praxis | SEO |
| ----------------------------- | --------- | -------------- | ------------ | --- |
| `/`                           | 85        | 100            | 96           | 45  |
| `/guider`                     | 97        | 100            | 96           | 45  |
| `/guider/lilla-bjornleden-40` | 99        | 100            | 96           | 45  |
| `/turer`                      | 97        | 100            | 96           | 45  |
| `/turer/174`                  | 96        | 100            | 96           | 45  |
| `/logga-in`                   | 100       | 100            | 96           | 45  |
| `/skapa-konto`                | 99        | 100            | 96           | 45  |

Resurstabellen visar hur mycket data varje sida hämtar, uppdelat efter typ. Varje sida har en egen tabell med följande information: resurstyp, storlek i kB (1 kB = 1 000 byte, baserat på mängden data som överförs över nätverket), antal anrop och en totalsumma.

Ett streck betyder att sidan inte hämtade några resurser av den typen.

Här är `/` som exempel:

| Typ         | Storlek |
| ----------- | ------- |
| Dokument    | 2 kB    |
| JavaScript  | 100 kB  |
| Stilmallar  | 10 kB   |
| Bilder      | -       |
| Media       | -       |
| Typsnitt    | -       |
| Tredje part | -       |
| Övrigt      | 15 kB   |
| Anrop       | 15      |
| Totalt      | 127 kB  |

#### FCP-resultat

Alla sidor ligger på 0,8 sekunder, under gränsen på 1,8 sekunder.

| Sida                          | FCP   |
| ----------------------------- | ----- |
| `/`                           | 0,8 s |
| `/guider`                     | 0,8 s |
| `/guider/lilla-bjornleden-40` | 0,8 s |
| `/turer`                      | 0,8 s |
| `/turer/174`                  | 0,8 s |
| `/logga-in`                   | 0,8 s |
| `/skapa-konto`                | 0,8 s |

#### LCP-resultat

Alla sidor ligger under gränsen på 2,5 sekunder. Högst är `/` och `/turer/174` med 2,1 sekunder.

| Sida                          | LCP   |
| ----------------------------- | ----- |
| `/`                           | 2,1 s |
| `/guider`                     | 2,0 s |
| `/guider/lilla-bjornleden-40` | 2,0 s |
| `/turer`                      | 1,8 s |
| `/turer/174`                  | 2,1 s |
| `/logga-in`                   | 1,8 s |
| `/skapa-konto`                | 1,8 s |

#### TBT-resultat

Alla sidor har 0 millisekunder, långt under gränsen på 200 millisekunder.

| Sida                          | TBT  |
| ----------------------------- | ---- |
| `/`                           | 0 ms |
| `/guider`                     | 0 ms |
| `/guider/lilla-bjornleden-40` | 0 ms |
| `/turer`                      | 0 ms |
| `/turer/174`                  | 0 ms |
| `/logga-in`                   | 0 ms |
| `/skapa-konto`                | 0 ms |

#### CLS-resultat

Fyra sidor ligger över gränsen på 0,1: `/`, `/guider`, `/turer` och `/turer/174`. Startsidans värde är högst, och det är det som drar ner dess poäng i Prestanda.

Eftersom startsidan (och sidor som hämtar data) tar lite tid på sig, "skjuts" footern ner och orsakar en förskjutning.

| Sida                          | CLS   |
| ----------------------------- | ----- |
| `/`                           | 0,276 |
| `/guider`                     | 0,102 |
| `/guider/lilla-bjornleden-40` | 0,029 |
| `/turer`                      | 0,102 |
| `/turer/174`                  | 0,102 |
| `/logga-in`                   | 0     |
| `/skapa-konto`                | 0,041 |

#### Speed Index-resultat

Alla sidor ligger på 0,8 sekunder, under gränsen på 3,4 sekunder.

| Sida                          | Speed Index |
| ----------------------------- | ----------- |
| `/`                           | 0,8 s       |
| `/guider`                     | 0,8 s       |
| `/guider/lilla-bjornleden-40` | 0,8 s       |
| `/turer`                      | 0,8 s       |
| `/turer/174`                  | 0,8 s       |
| `/logga-in`                   | 0,8 s       |
| `/skapa-konto`                | 0,8 s       |

### Insikter från mätningen (Insights)

Insights visar vad Lighthouse har identifierat som potentiella prestandaproblem och vad som bromsar sidan. Nedan listas de problem som upptäcktes vid mobilmätningen. De kommer att ses över och, där det är möjligt, åtgärdas. Resultaten redovisas under [Mätningar gjorda efter optimeringar](#mätningar-gjorda-efter-optimeringar).

#### Layout shift culprits

Lighthouse pekar ut sidfoten som det som hoppar på `/guider`, `/turer` och `/turer/174` (0,102). På `/` hoppar sektionen "Populärast just nu" (0,260) och sidfoten (0,016).

#### Network dependency tree

På `/` hämtar sidan saker i en kedja: HTML, sedan huvudskriptet (61 kB) och sedan fyra CSS-filer.

#### Render-blocking requests

CSS-filer, bland annat den globala styling-filen  (3,4 kB), måste hämtas innan sidan kan ritas. Lighthouse uppskattar att det kostar 140 ms.

#### Reduce unused JavaScript

Huvudskriptet har 35 till 39 KiB kod som inte används vid första laddningen. Lighthouse uppskattar att det kostar 300 ms.

#### Back/forward cache

Webbläsaren kan inte återställa sidan med bakåtknappen, av 2 skäl. Skälen är inte undersökta.

## Mätningar gjorda efter optimeringar

## Följande optimeringar är gjorda

### CLS-resultat

#### Problemet

Vissa delar av Utpost är snabbare än andra och det gör att de läses in olika snabbt. När Utpost laddas in vissas i princip bara vår `header` och  `footer`;  `main` är tom.

Efter som `main` väntar på data, skjuter den ner  `footer` utanför viewporten - det orsakar ett "layout shift" (förskjutning av innehåll).

#### Lösningen

För att lösa problemet använder vi den inbyggda [\<Suspense>-komponenten från Vue](https://vuejs.org/guide/built-ins/suspense.html). Lösningen anses vara experimental, men den löser våra problem!

#### Resultatet

CLS går ner till 0 på alla sidor vi mäter.

### Insights

#### Render-blocking requests

##### Problemet

##### Lösningen

##### Resultatet

#### Network dependency tree

##### Problemet

##### Lösningen

##### Resultatet

### Diagnostics

#### Reduce unused JavaScript

##### Problemet

##### Lösningen

##### Resultatet

#### Page prevented back/forward cache restoration

##### Problemet

"Bakåt- och framåtcachen" (back/forward cache, eller bfcache) sparar en hel sida i webbläsarens minne när du navigerar bort från den. När du sedan trycker på bakåtknappen kan webbläsaren visa sidan direkt, på samma rullningsposition som tidigare, utan att behöva hämta den igen.

Utpost skickade tidigare `Cache-Control: no-cache, no-store` med alla svar. `no-store` innebär att webbläsaren inte får spara svaret, vilket oftast också hindrar sidan från att hamna i bfcache.

Lighthouse identifierade två orsaker:

- HTML-sidan skickades med `no-store`
- Ett anrop från JavaScript fick ett svar med `no-store`

##### Lösningen

Vi har tagit bort `no-store` från den gemensamma nginx-filen `headers.conf` och låter i stället varje typ av svar ha egna cache-regler.

API:et hanterar sina egna regler i ett mellanprogram (kod som körs före varje anrop), eftersom det är API:et som vet vilka svar som innehåller känslig information.

- HTML-sidor får `no-cache`. Webbläsaren får spara sidan, men måste kontrollera med servern att den fortfarande är aktuell innan den används
- Filer i `/assets/` får en giltighetstid på ett år och `immutable`, eftersom hashvärdet i filnamnet ändras när innehållet ändras
- API:et och GraphQL får `private, no-cache`, vilket innebär att bara användarens egen webbläsare får spara svaren. `/api/auth` behåller `no-store` eftersom svaren innehåller användarens namn och e-postadress

##### Resultatet

Lighthouse rapporterar inte längre några hinder för att använda bfcache.

En sida som har gjort ett inloggningsanrop kan fortfarande inte återställas från bfcache så länge den är öppen, eftersom svaret från `/api/auth` har `no-store`. Det är en kompromiss vi accepterar eftersom skyddet av användarens uppgifter är viktigare.

### SEO

Utpost saknade `robots.txt`, vilken lades till. Ingen crawler får "spindla" Utpost.
