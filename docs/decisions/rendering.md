---
title: "Rendering"
description: "Anger var guider och turer renderas (i webbläsaren, på servern eller vid byggtillfället) och hur en sida som inte finns (eller har något fel) får rätt statuskod. Ingår i M10-momentet."
created: "2026-11-30"
published_date: "2026-11-30"
last_modified_date: "2026-12-15"
version: "3"
---

## Beslut

Vi har landat i beslutet att använda Static Site Generation (SSG) för guider och Client-Side Rendering (CSR) för turer och vissa utvalda delar av webbplatsen. Beslutet grundar sig i att Utpost till största delen består av statiskt innehåll, samtidigt som användarna ska kunna skapa och hantera egna turer. API:et kan redan skapa och ta bort turer, men appen har ännu inget sätt att göra det.

Turerna kommer alltså fortsatt att renderas i webbläsaren (CSR), vilket gör det möjligt för användarna att managera sina turer utan att ett nytt bygge av webbplatsen behöver göras.

För att detta ska fungera ska Vue skicka besökaren till en särskild adress när en tur saknas, och nginx ska svara där med HTTP-statuskod 404. Det är inte byggt än, se [Genomförande](#genomförande). På så sätt blir nya turer tillgängliga direkt, samtidigt som besökare får rätt statuskod om de försöker nå en tur som inte finns. Nackdelen är att den första förfrågan fortfarande får HTTP-statuskod 200 och att adressen byts.

Kostnaden bedöms vara liten. Sidan laddas en extra gång, men bara när en tur saknas, när adressen är okänd eller när API:et inte fungerar. Därför behöver vi inget extra API-anrop och ingen caching.

Vi behöver däremot undersöka vidare hur själva Utpost kan byggas inkrementellt, det vill säga i mindre steg, så att hela webbplatsen inte behöver byggas om varje gång en enskild guide ändras.

### Bakgrund

I dagsläget vet nginx inte vilka guider som faktiskt finns. Dess uppgift är att hantera inkommande förfrågningar och kontrollera om det finns en motsvarande fil på servern. För vanliga sidbegäranden används regeln `try_files $uri /index.html`. Om ingen fil matchar den begärda adressen skickas `index.html` i stället, med HTTP-statuskod 200.

Problemet är att detta även gäller adresser till guider som inte finns, till exempel `/guider/vagen-till-mordor`. nginx kan inte avgöra om guiden existerar utifrån filsystemet, eftersom guiderna inte finns som separata HTML-filer på servern.

Det beror på att guiderna använder Client-Side Rendering (CSR), vilket innebär att innehållet byggs upp i webbläsaren. nginx skickar därför samma `index.html` oavsett vilken guide som efterfrågas. Den här lösningen är nödvändig för att direktlänkar och omladdningar ska fungera med Vue Router i history mode. Vue Router läser sedan av adressen i webbläsaren, och först när applikationen hämtat informationen från API:et kan den avgöra om guiden faktiskt finns.

Med Static Site Generation (SSG) fungerar det annorlunda. Varje guide genereras som en egen HTML-fil vid bygget. nginx kan då kontrollera om den efterfrågade filen finns och returnera HTTP-statuskod 404 om den saknas, utan att behöva starta applikationen i webbläsaren.

## Uppdatering 14 december 2026

Vi har ännu inte genomfört stegen under [Genomförande](#genomförande). Routern saknar adresser för `/404`, `/500` och `/503`, och nginx saknar motsvarande `location`-block. Om en tur eller guide saknas returneras därför fortfarande HTTP-statuskod 200.

Rutten `/api/tours/<id>` finns inte längre. I GraphQL returneras `null` om en tur saknas, medan ett ogiltigt id ger felkoden `BAD_USER_INPUT`. I stället för att skicka besökaren vidare till `/404` visar tursidan meddelandet "Turen finns inte."

## Uppdatering 15 december 2026

Steg 1, 2 och 3 under [Genomförande](#genomförande) nämner `bigFetch` och `/api/tours/:id` för turer. Tursidan hämtar nu turen med urql och GraphQL-fältet `tour(id)`, och `bigFetch` används bara av guidelistan och guidesidan.

## Detta valde vi mellan

### Static Site Generation (SSG)

Sidorna genereras vid byggtillfället och levereras som färdig HTML. Ger snabb laddning och bra förutsättningar för sökmotoroptimering.

#### Fördelar (SSG)

- Innehållet syns direkt, utan att JavaScriptet har laddats
- Ingen ny server behövs, eftersom nginx redan serverar filer
- En guide som saknas kan få statuskod 404

#### Nackdelar (SSG)

- Varje publicering kräver ett bygge, och API:et måste köra medan bygget pågår
- En färdig sida är gammal tills den byggs om. Webhooken från CMS:et rensar i dag bara API:ets cache, så den skulle behöva starta bygget
- nginx behöver en egen regel för guiderna som svarar 404 när filen saknas, eftersom dagens regel skickar `index.html` för alla adresser

### Client-Side Rendering (CSR)

Sidorna byggs upp i webbläsaren med JavaScript. Ger en interaktiv upplevelse men kan fördröja visningen av innehållet.

#### Fördelar (CSR)

- Kostar ingenting nytt, eftersom Utpost fungerar så i dag
- Innehållet hämtas från API:et vid varje sidvisning och behöver inte byggas om vid publicering

#### Nackdelar (CSR)

- Besökaren får en tom sida tills JavaScriptet har laddats och svaret från API:et har kommit, och det märks mest på en långsam mobil
- Innehållet finns inte i den första HTML:en, så sökmotorn behöver köra JavaScript för att läsa det
- En guide som saknas ger statuskod 200, om vi inte skickar besökaren vidare (se [önskade svar](#önskade-svar))

### Server-Side Rendering (SSR)

Sidorna genereras på servern när en besökare begär dem. Innehållet levereras som färdig HTML utan att hela webbplatsen behöver byggas om vid varje publicering.

#### Fördelar (SSR)

- Innehållet syns direkt, utan att JavaScriptet har laddats
- Innehållet behöver inte byggas om vid publicering
- En guide som saknas kan få statuskod 404, om servern kontrollerar att guiden finns

#### Nackdelar (SSR)

- Kräver en container till i stagingmiljön, eftersom nginx inte kan köra Vue och något måste bygga sidorna vid varje besök
- Servern kör Vue när en sida efterfrågas. En cache kan återanvända färdiga sidor

## Vad som hade fått oss att byta

### Soft 404

Med planen under [Genomförande](#genomförande) får en guide som saknas HTTP-statuskod 404 direkt, när guiderna genereras med SSG. En tur som saknas får fortfarande 200 på den första förfrågan, innan Vue skickar besökaren vidare till `/404`. Klassar Google Search Console ändå tursidorna som soft 404, byter vi till SSR för turerna, så att servern kan svara med 404 direkt.

### Byggtiden

SSG kräver ett nytt bygge vid varje publicering, och API:et måste vara igång medan bygget körs. Om bygget tar så lång tid att redaktionen inte vill vänta på det, eller om vi får betydligt fler guider än de 40 som finns i testdatan, går vi över till inkrementella byggen eller SSR.

### Guiderna ändras ofta

Ändras guiderna ofta, eller vill redaktionen se en ändring direkt, blir ett nytt bygge vid varje publicering ett hinder. Då byter vi till SSR.

## Nulägesbild

Utpost är idag en Client-Side Rendering (CSR)-applikation, vilket innebär att sidornas innehåll byggs upp i webbläsaren när de laddas. nginx skickar samma `index.html` oavsett om den efterfrågade guiden finns eller inte. Det innebär att både en befintlig guide och en guide som saknas returnerar samma HTTP-statuskod (200) och skickar samma HTML-innehåll från servern.

Kommandona nedan kördes mot stagingmiljön. Stagingmiljön somnar när ingen använder den, och databaserna startar tomma när den vaknar, så testdatan skapas på nytt med slumpade guidenamn. Adressen till en guide som finns kan därför ändras, och du hämtar en ny från `/api/guides/popular` innan du kör kommandona.

### En befintlig guide

In:

```sh
curl -s -o /dev/null -w "HTTP %{http_code} | %{size_download} bytes\n" https://utpost-staging.yellowisland-a04de7fc.swedencentral.azurecontainerapps.io/guider/norra-sjorundan-2
```

Ut:

```text
HTTP 200 | 655 bytes
```

### En guide som inte finns

In:

```sh
curl -s -o /dev/null -w "HTTP %{http_code} | %{size_download} bytes\n" https://utpost-staging.yellowisland-a04de7fc.swedencentral.azurecontainerapps.io/guider/vagen-till-mordor
```

Ut:

```text
HTTP 200 | 655 bytes
```

## Jämförelse av svarsinnehåll

Att båda guiderna ger samma storlek på svaret behöver inte betyda att innehållet är identiskt. Det visar däremot att servern skickar lika mycket data oavsett om guiden finns eller inte.

För att kontrollera om svarsinnehållet faktiskt är identiskt kan vi jämföra dem med `diff`:

```sh
diff <(curl -s https://utpost-staging.yellowisland-a04de7fc.swedencentral.azurecontainerapps.io/guider/norra-sjorundan-2) \
     <(curl -s https://utpost-staging.yellowisland-a04de7fc.swedencentral.azurecontainerapps.io/guider/vagen-till-mordor)
```

Om inget visas i terminalen är svarsinnehållet identiskt.

## Slutsats

Det innebär att både existerande och icke-existerande guider returnerar samma HTTP-statuskod (200) och skickar samma HTML-innehåll från servern. Detta beror på att nginx använder `index.html` som fallback för adresser som inte motsvarar en fysisk fil.

Först när Vue-applikationen körs i webbläsaren och hämtar information från API:et kan den avgöra om guiden faktiskt finns. Det innebär att även adresser till guider som saknas får HTTP-statuskod 200, vilket inte är önskvärt ur ett SEO- (sökmotoroptimerings-) och HTTP-perspektiv.

## Möjlig lösning

Lösningen har två delar. Beslutet om SSG för guider gäller, men det genomför vi senare. Först inför vi omdirigeringarna för turer och okända adresser.

Problemet kan lösas genom att använda Static Site Generation (SSG) för guider. Då genereras varje guide som en egen HTML-fil vid bygget, vilket gör att nginx kan avgöra om en efterfrågad guide finns eller inte.

Om en motsvarande fil saknas kan nginx returnera HTTP-statuskod 404 direkt, utan att behöva skicka `index.html` och låta Vue-applikationen avgöra om guiden finns.

För turer, som fortsatt använder Client-Side Rendering (CSR), skickar vi i stället besökaren till en adress där nginx svarar med rätt statuskod. Se [önskade svar](#önskade-svar).

## Önskade svar

Vi vill att en sida som saknas ger rätt statuskod, så att den inte ser ut som en sida som fungerar. När en tur eller en guide saknas, id:t är ogiltigt eller adressen är okänd skickar Vue besökaren till `/404`, och nginx svarar där med HTTP-statuskod 404 och skickar `index.html`, så att Vue visar sidan. Det följer [Googles råd för appar som renderas i webbläsaren](https://developers.google.com/search/docs/crawling-indexing/javascript/fix-search-javascript).

Om API:et inte svarar skickar Vue besökaren till `/503`, där nginx svarar med HTTP-statuskod 503. Om API:et ger ett serverfel skickar Vue besökaren till `/500`, där nginx svarar med HTTP-statuskod 500. Felsidorna har en länk till startsidan.

Den första förfrågan får fortfarande HTTP-statuskod 200 och adressen byts. En sida som säger att innehållet saknas men svarar med HTTP-statuskod 200 kallas [soft 404](https://developers.google.com/search/docs/advanced/crawling/soft-404-errors). Googlebot kör JavaScript och följer omdirigeringen. Robotar som inte kör JavaScript ser bara den första förfrågan.

Varje fall visar vilket svar vi vill ha från API:et (anropet till `/api/tours/<id>`) och från klienten (adressen som webbläsaren hämtar).

### Turen finns

- Exempel: `/turer/42`
- API: HTTP-statuskod 200
- Klienten: HTTP-statuskod 200

### Turen finns inte

- Exempel: `/turer/9999`
- API: HTTP-statuskod 404
- Klienten: HTTP-statuskod 404

Vi testade i nginx 1.30.8 (Docker) att en `location` med `error_page` till `/index.html` och `return 404` returnerar HTTP-statuskod 404 tillsammans med sidans innehåll. I testet var innehållet nginx välkomstsida, eftersom den låg som `index.html`.

### Guiden finns inte

- Exempel: `/guider/vagen-till-mordor`
- API: HTTP-statuskod 404
- Klienten: HTTP-statuskod 404 via omdirigeringen till `/404`, tills guiderna genereras med SSG

### Snedstreck på slutet ("trailing slash")

- Exempel: `/turer/42/`
- Klienten: HTTP-statuskod 301, till `/turer/42`, med en eventuell query string kvar

Vi testade med en minimal konfiguration i nginx 1.30.8 (Docker) och headern `Host: example.com`. Utan `absolute_redirect off` blev `Location` `http://example.com:3001/turer/42`, alltså med containerns port. Med `absolute_redirect off` blev den `/turer/42`, och en query string (`?x=1`) följde med i omdirigeringen.

Azures ingress (Azures ingångspunkt för inkommande trafik till applikationen) avslutar TLS och skickar vanlig HTTP till containern, så nginx ser `http` och sin egen port ([Microsofts dokumentation](https://learn.microsoft.com/en-us/azure/container-apps/ingress-overview)). Vi har inte testat omdirigeringen via Azure ingress ännu, så den behöver verifieras i stagingmiljön.

### Ogiltigt id

- Exempel: `/turer/abc`, `/turer/-1`, `/turer/0`, `/turer/6.7`, `/turer/99999999999` (större än 2 147 483 647), `/turer/1e3`, `/turer/0x10`, `/turer/42.0` och `/turer/0042`
- API: HTTP-statuskod 400
- Klienten: HTTP-statuskod 404

### Okänd adress

- Exempel: `/shrek-2-electric-boogaloo` och `/turer/2/infinity`
- API: inget anrop
- Klienten: HTTP-statuskod 404

### API:et svarar inte

- Exempel: `/turer/42`
- API: inget svar inom tidsgränsen, eller HTTP-statuskod 502, 503 eller 504 (nginx svarar 502 när API:et avvisar anslutningen och 504 när det inte svarar i tid)
- Klienten: HTTP-statuskod 503, eftersom tjänsten är tillfälligt otillgänglig

I samma test returnerade en `location` med `return 503` HTTP-statuskod 503 tillsammans med sidans innehåll. En adress under `/api/` returnerade HTTP-statuskod 502 när den bakomliggande servern (upstream) avvisade anslutningen. Om servern tog emot anropet men inte svarade inom den konfigurerade `proxy_read_timeout` (2 sekunder i testet) returnerade nginx i stället HTTP-statuskod 504.

### API:et ger serverfel

- Exempel: `/turer/42`
- API: ett annat serverfel, till exempel HTTP-statuskod 500
- Klienten: HTTP-statuskod 500

## Så testade vi

Vi testade nginx-reglerna lokalt i Docker med avbildningen `nginx:stable-alpine` (nginx 1.30.8). Varje test använde en minimal konfiguration som endast innehöll regeln som skulle testas. Vi gjorde anropen med `curl -i` och använde headern `Host: example.com` vid test av omdirigeringen.

För att testa HTTP-statuskod 504 startade vi en liten server lokalt som tog emot anrop men aldrig skickade något svar. Vi satte då `proxy_read_timeout` till 2 sekunder.

Det innebär att vi har testat reglerna var för sig, men ännu inte testat den kompletta konfigurationen i `client/nginx/default.conf.template`.

## Genomförande

### 1. Skriv tester först

- Skriv tester för klienten i `client/tests/components/TourArticle.test.ts` och i en ny `client/tests/components/GuideArticle.test.ts`
- Skriv ett test för API:et i `api/tests/routes/tours/index.test.ts`
- Skriv tester för `bigFetch` (statuskod, tidsgräns och ett nytt försök) samt för regeln som fångar alla okända adresser i `client/tests/routing`
- Kontrollera att testerna misslyckas innan ändringarna finns

### 2. Gör klienten redo för `/404`, `/500` och `/503`

- Lägg till adressen `/404` i `client/src/router/index.js`, som visar den befintliga `NotFoundView` så att regeln som fångar alla okända adresser inte hamnar i en loop, och vyer för `/500` och `/503`
- Låt `bigFetch` lämna ut statuskoden, avbryta anropet efter en tidsgräns och försöka en gång till innan besökaren skickas till `/503`, eftersom stagingmiljön kan behöva en stund på sig att vakna
- Låt `TourArticle.vue` och `GuideArticle.vue` skicka besökaren enligt [önskade svar](#önskade-svar), med `window.location.replace` i stället för `router.push`, så att sidan laddas om och når nginx
- Låt regeln som fångar alla okända adresser (`/:pathMatch(.*)*` i samma fil) skicka besökaren till `/404`

### 3. Dela id-regeln mellan API:et och klienten

- Flytta mönstret `TOUR_ID_PATTERN` (siffror utan inledande nolla) från `api/src/schemas/photos.ts` och gränsen `MAX_IDENTIFIER` (2 147 483 647) från `api/src/schemas/common.ts` till `shared`
- Använd dem för id i adressen, både i `/api/tours/:id` och i klienten
- Låt `api/src/schemas/photos.ts` importera mönstret från `shared`
- Låt `idSchema` vara kvar, eftersom `guideId` skickas som tal

### 4. Lägg till reglerna i nginx

- Lägg till `location = /404`, `location = /500` och `location = /503` i `client/nginx/default.conf.template`, och låt var och en ha `error_page` till `/index.html` och `return` med sin statuskod
- Lägg till en `rewrite` för `/turer/<id>/` med `absolute_redirect off`, så att HTTP-statuskod 301 får en relativ adress
- Kontrollera reglerna med `curl`, även att en query string (`?x=1`) följer med i omdirigeringen, och testa omdirigeringen live mot stagingmiljön, eftersom trafiken där går genom Azures ingress
- Gör kontrollen automatisk i jobbet Deploy till Azure staging, som redan röktestar staging, så att den misslyckas om ett `location`-block försvinner
