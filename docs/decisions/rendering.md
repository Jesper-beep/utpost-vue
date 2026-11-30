---
title: "Rendering"
description: "Anger var guidesidorna renderas: i webbläsaren, på servern eller vid byggtillfället. Ingår i M10-momentet."
created: "2026-11-30"
published_date: "-"
last_modified_date: "2026-11-30"
version: "1"
---

## Beslut

Vi har landat i beslutet att välja Static Site Generation (SSG) för guider och Client-Side Rendering (CSR) för turer (och utvalda övriga delar). Detta på grund av att Utpost främst visar statiskt innehåll, men samtidigt behöver en flexibilitet mot sina användare när de laddar upp sina turer.

Turerna fortsätter alltså att renderas i webbläsaren (CSR), eftersom användarna kan skapa och ändra dem när som helst.

Om turerna ska förbli CSR, måste Nginx fråga API:et om en tur finns innan sidan skickas, och svara med statuskod 404 om den saknas. En ny tur syns då direkt, utan nytt bygge, och en tur som saknas får rätt statuskod - men det kostar ett extra anrop.

Dock behöver vi göra mer research kopplat till hur själva Utpost ska byggas inkrementellt (i steg), för att undvika att hela webbplatsen byggs om när endast en guide ändras.

### Bakgrund

Servern vet inte vilka guider som finns. Nginx använder samma regel för alla adresser till faktiska sidor: `try_files $uri /index.html`. Om ingen fil matchar adressen skickas `index.html` i stället, med statuskod 200. Det gäller även adresser till guider som inte finns, till exempel `/guider/vagen-till-mordor`.

Det beror på att sidan använder Client-Side Rendering (CSR), vilket innebär att innehållet byggs upp i webbläsaren. Utan den här Nginx-regeln skulle en omladdning eller en direktlänk till en guide ge 404, eftersom det bara finns en `index.html` på servern. Vue Router läser adressen i webbläsaren, och först när svaret från GraphQL kommer vet appen om guiden finns.

Med Static Site Generation (SSG) byggs varje guide till en egen HTML-fil. Nginx kan då hitta filerna med `try_files` och returnera statuskod 404 för guider som saknas.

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
- Nginx behöver en egen regel för guiderna som svarar 404 när filen saknas, eftersom dagens regel skickar `index.html` för alla adresser

### Client-Side Rendering (CSR)

Sidorna byggs upp i webbläsaren med JavaScript. Ger en interaktiv upplevelse men kan fördröja visningen av innehållet.

#### Fördelar (CSR)

- Kostar ingenting nytt, eftersom Utpost fungerar så i dag
- Innehållet hämtas från GraphQL vid varje sidvisning och behöver inte byggas om vid publicering

#### Nackdelar (CSR)

- Besökaren får en tom sida tills JavaScriptet har laddats och svaret från GraphQL har kommit, och det märks mest på en långsam mobil
- Innehållet finns inte i den första HTML:en, så sökmotorn behöver köra JavaScript för att läsa det
- En guide som saknas ger statuskod 200

### Server-Side Rendering (SSR)

Sidorna genereras på servern när en besökare begär dem. Innehållet levereras som färdig HTML utan att hela webbplatsen behöver byggas om vid varje publicering.

#### Fördelar (SSR)

- Innehållet syns direkt, utan att JavaScriptet har laddats
- Innehållet behöver inte byggas om vid publicering
- En guide som saknas kan få statuskod 404, om servern kontrollerar att guiden finns

#### Nackdelar (SSR)

- Kräver en container till i stagingmiljön, eftersom nginx inte kan köra Vue och något måste bygga sidorna vid varje besök
- Servern kör Vue när en sida efterfrågas. En cache kan återanvända färdiga sidor

## Nulägesbild

Utpost är idag en CSR-applikation, vilken betyder att sidorna byggt ihop i browsern när de servas. Det gör att både en riktigt guide och en guide som inte finns kostar lika mycket (i data).

Utpost visar HTTP-statuskod 200 för båda eftersom nginx inte vet vilka guider som finns.

### En riktigt guide

In:

```sh
curl -s -o /dev/null -w "%{size_download}\n" https://utpost-staging.yellowisland-a04de7fc.swedencentral.azurecontainerapps.io/guider/norra-hallstigen-2
```

Ut:

```text
655
```

### En guide som inte finns

In:

```sh
curl -s -o /dev/null -w "%{size_download}\n" https://utpost-staging.yellowisland-a04de7fc.swedencentral.azurecontainerapps.io/guider/vagen-till-mordor
```

Ut:

```text
655
```
