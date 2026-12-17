---
title: "GraphQL"
description: "Beslut om huruvida GraphQL ersätter eller kompletterar REST, med uppmätta siffror för startsidan. Del av M4-momentet."
created: "2026-10-19"
published_date: "2026-10-19"
last_modified_date: "2026-12-17"
version: "6"
---

## Beslut

GraphQL kompletterar REST. Läsningar som idag kräver flera anrop, som startsidan, går via `/graphql`. Inloggning, bilduppladdning och allt som ändrar eller raderar stannar i REST. REST-rutterna svarar som förut.

Undantaget är `createTour`. Det finns både som `POST /api/tours` i REST och som mutation i GraphQL. Klienten skapar inga turer än. När den gör det väljer vi en av dem.

### Uppdatering 20 november 2026

Vi har tagit bort mutationen `createTour`. Vi skapar nu turer bara via REST, med `POST /api/tours`.

### Uppdatering 25 november 2026

Backenden är omarbetad, se [dokumentet om backenden](../backend.md). Siffrorna nedan gäller koden före omarbetningen.

`GET /api/tours` gjorde över 200 frågor för 50 turer. Nu hämtar en enda fråga turerna med användare, guide, bilder och mätpunkter. GraphQL var redan lagat med DataLoader i M5.

### Uppdatering 1 december 2026

Vi ändrar principen för hur vi hämtar data: GraphQL används för alla läsningar och REST för alla skrivningar.

Det gäller även läsningar som bara kräver ett enda anrop, till exempel guidelistan, guidesidan och tursidan. Idag hämtar de sin data via REST med hjälp av funktionen `bigFetch`.

#### Varför gör vi ändringen?

`bigFetch` fångar upp alla fel och returnerar en tom lista. Om någon till exempel öppnar en guide som inte finns kraschar sidan och visar ingenting.

Med GraphQL-klienten urql får vi i stället ett `error`-värde som sidan kan hantera och visa för användaren. Det innebär också att vi får ett gemensamt sätt att hantera fel och en tydlig princip för alla läsningar.

Vi förväntar oss däremot ingen märkbar skillnad i laddningstid vid första sidladdningen, eftersom det blir ett anrop både före och efter ändringen. För att verifiera det kör vi `npm run performance` före och efter flytten.

#### Plan

1. Guidelistan flyttas först. Den kräver inga ändringar i API:et
2. Vi lägger till fältet `body` på `Guide` i schemat. Det gör att även guidesidan kan flyttas. Innehållet hämtas från CMS:et
3. Tursidan flyttas. Efter en bilduppladdning hämtar vi turen på nytt
4. Vi tar bort `bigFetch`

#### Att hålla koll på

- REST-skrivningar uppdaterar inte urql:s cache. Eftersom urql inte känner till ändringarna behöver vi själva hämta om de queries som påverkas efter en skrivning
- Fler läsningar innebär fler GraphQL-anrop. Gränsen på 100 anrop per fält, IP-adress och 15 minuter kan därför bli relevant. Vi behöver ta ställning till den innan vi genomför flytten

### Uppdatering 14 december 2026

Vi flyttar tursidan till GraphQL (steg 3 i planen från 1 december) i samma PR som lagar skuld 7. Då räcker det att begränsa mätpunkterna på ett ställe, och vi tar bort läsningarna av turer i REST i stället för att skydda dom.

Vid granskningen hittade vi också att REST-läsningen av turer skickade e-post och riktiga namn till alla. Den läsningen tar vi bort.

Guidelistan och guidesidan (steg 1, 2 och 4) ingår inte och hör till skuld 14.

### Uppdatering 15 december 2026

- `Guide` har inte längre fältet `bodyHtml`, eftersom texten bor i CMS:et. Kommandona under [Mätningar](#mätningar) och exemplet under [Schema](#schema) som använder `bodyHtml` fungerar därför inte längre
- `popularGuides(limit)` har samma tak på 200 som `tours(limit)`
- Klientens svarstyper genereras med codegen sedan M5

### Uppdatering 17 december 2026

Guidelistan och guidesidan visar nu ett felmeddelande med en länk till startsidan när hämtningen misslyckas. Förut såg besökaren en tom sida, eftersom `bigFetch` bara loggade felet.

`bigFetch` loggar felet som förut och lämnar nu också ut `hasFailed`. Är värdet sant visar sidan `GuideError.vue` i stället för innehållet. Vi valde den minsta lösningen som gör felet synligt, och guidelistan och guidesidan hämtar fortfarande data med `bigFetch`.

Meddelandet är detsamma för alla fel. Det skiljer inte på en guide som saknas och ett fel hos oss, så texten säger att det kan vara någon av dom.

### Varför

- GraphQL sparar anrop. Startsidan går från 4 anrop till 1 (React-appen gör 5). Databasen gör lika många frågor som förut (4), så det är nätverket som vinner
- Svaret blir bara c:a 16 % mindre: 26020 mot 30845 byte. Kortet visar 180 tecken av `body_html` men vi hämtar hela texten. GraphQL kan välja fält, inte klippa dem
- GraphQL fixar inte N+1: 191 databasfrågor mot 201 för 50 turer. Varje tur ger en fråga var för `user`, `photos` och `logs`, och en för `guide` om turen har en. Det tar vi i M5
- Bara läsningar med flera anrop tjänar på GraphQL. Inloggning är ett enda anrop. Bilder skickas som filer, och det hjälper inte GraphQL till med. De stannar i REST, och inget i mätningarna talar för att skriva om dem

## Vad som hade fått oss att byta

### Taket för anrop

GraphQL har en gräns på 100 anrop per `Query`-fält, IP-adress och 15 minuter. Når en vanlig besökare gränsen när fler sidor läser via GraphQL, höjer vi gränsen eller flyttar läsningar tillbaka till REST.

### Skrivningar med flera anrop

Skrivningarna stannar i REST, eftersom inloggning är ett enda anrop och bilder skickas som filer. Får vi en skrivning som kräver flera anrop i följd, som läsningarna gjorde före M4 (startsidan gick från 4 anrop till 1), flyttar vi den till GraphQL.

## Bakgrund

Startsidan i React-appen hämtar fem saker när den öppnas:

- `/api/guides`
- `/api/guides/popular`
- `/api/guides/regions`
- `/api/tours/latest`
- `/api/health`

Det finns med bland de mindre problemen i [skulddokumentet](../debt.md). Vue-klienten behöver fyra av dem, eftersom `/api/health` inte följde med i flytten.

Frågan är om en enda GraphQL-fråga löser det, och om det i så fall är värt att ha två API-stilar bredvid varandra. Siffrorna nedan kommer från vår egen seedade databas.

Så här mätte vi står under [Mätningar](#mätningar).

### Uppmätta siffror

#### Startsidan via REST

- Anrop: 4 (5 med `/api/health`)
- Storlek: 30845 bytes
- Databasförfrågningar: 4 st

#### Startsidan via GraphQL

- Anrop: 1
- Storlek: 26020 bytes
- Databasförfrågningar: 4 st

#### 50 turer via REST

- Databasförfrågningar: 201 st, räknat i koden

#### 50 turer via GraphQL (`AllaTurer`)

- Storlek: 66285 bytes
- Databasförfrågningar: 191 st

## Mätningar

Vi mäter samma vy, startsidan, mot samma seedade databas:

- REST mäts i React-appen (`web/`), som är oförändrad och gör fem anrop
- GraphQL mäts i Vue-klienten (`client/`), som gör ett

Kommandona utgår från att allt körs i OrbStack, Podman eller Docker. Alla anrop går via klienternas nginx.

Observera att Vue-vyn bara behöver fyra av React-startsidans fem anrop, eftersom `/api/health` inte följde med i flytten.

### Innan du startar

Se till att OrbStack/Podman eller Docker är igång.

1. Kör `npm run docker:up`
2. Kör `npm run docker:seed`

### REST

Alla förfrågningar görs med GET. Endpointen (slutpunkt/ändpunkt) `/api/health` utelämnas. Alla mätningar okomprimerade.

- curl -s `<endpoint>` | wc -c

#### De fyra endpoints som vi testar

- `localhost:3000/api/guides`
- `localhost:3000/api/guides/popular`
- `localhost:3000/api/guides/regions`
- `localhost:3000/api/tours/latest`

##### Alla guider

- Endpoint: `/api/guides`
- Vad: Alla guider, senast uppdaterad först
- Storlek: 26128 byte, c:a 25,5 kB

##### Populära guider

- Endpoint: `/api/guides/popular`
- Vad: De 6 senaste publicerade guiderna
- Storlek: 3908 byte

##### Landskap

- Endpoint: `/api/guides/regions`
- Vad: Alla landskap, utan dubbletter
- Storlek: 96 byte

##### Senaste turerna

- Endpoint: `/api/tours/latest`
- Vad: De 5 senaste turerna
- Storlek: 713 byte

##### Hälsokontroll

- Endpoint: `/api/health`
- Vad: Om API:et, Postgres och MongoDB svarar. Vue-klienten använder inte den
- Storlek: 42 byte

#### Summa av REST

- Antal förfrågningar: 5 (inklusive /api/health)
- Total mängd: 30887 bytes (inklusive /api/health)

### GraphQL

Alla förfrågningar görs med POST. Alla mätningar okomprimerade.

```sh
curl -s localhost:3001/graphql -H "Content-Type: application/json" -d '{"query":"query Startsidan { guides { id slug title region difficulty body_html: bodyHtml length_km: lengthKm } popularGuides(limit: 6) { id slug title region difficulty body_html: bodyHtml length_km: lengthKm } regions tours(limit: 5) { id title distance_m: distanceM } }"}' | wc -c
```

#### Den endpoint vi testar

- `localhost:3001/graphql`

##### Startsidan

- Endpoint: `/graphql`
- Vad: Allt startsidan visar som en fråga
- Storlek: 26020 bytes

#### Summa av GraphQL

- Antal förfrågningar: 1
- Total mängd: 26020 bytes

### Databas-förfrågningar

Antal frågor till Postgres. REST räknas i rutternas kod, eftersom API:et inte loggar dem. GraphQL läses ur API-loggen, som skriver en rad för varje fråga med antalet databasfrågor.

1. Kör `Startsidan`, frågan som startsidan skickar. Kommandot finns under [GraphQL](#graphql) ovan
2. Kör `AllaTurer`, den tyngsta frågan:

    ```sh
    curl -s localhost:3001/graphql -H "Content-Type: application/json" -d '{"query":"query AllaTurer { tours(limit: 50) { id user { displayName } guide { title } photos { id } logs { recordedAt } } }"}' | wc -c
    ```

    *Skickar en GraphQL-fråga till API:et och skriver ut hur många bytes som kommer tillbaka.*

3. Läs loggen:

    ```sh
    docker logs utpost-api | grep graphql
    ```

    *Tittar i loggen för API:et och visar bara raderna som innehåller "graphql".*

Varje rad ser ut så här, där siffran är antalet databasfrågor:

```text
graphql Startsidan: N databasfrågor
```

#### Startsidan via REST

##### Alla guider

- Endpoint: `/api/guides`
- Frågor: 1

##### Populära guider

- Endpoint: `/api/guides/popular`
- Frågor: 1

##### Landskap

- Endpoint: `/api/guides/regions`
- Frågor: 1

##### Senaste turerna

- Endpoint: `/api/tours/latest`
- Frågor: 1

#### Summa av startsidan via REST

- Antal förfrågningar: 4
- Antal frågor: 4

#### Startsidan via GraphQL

##### Startsidan

- Endpoint: `/graphql`
- Vad: Allt startsidan visar som en fråga
- Frågor: 4

#### Summa av startsidan via GraphQL

- Antal förfrågningar: 1
- Antal frågor: 4

#### Den tyngsta frågan via REST

##### Alla turer

- Endpoint: `/api/tours`
- Vad: De 50 senaste turerna, med användare, guide, bilder och punkter
- Frågor: 1 + 4 per tur, alltså 201 för 50 turer

#### Den tyngsta frågan via GraphQL

##### AllaTurer

- Endpoint: `/graphql`
- Vad: 50 turer, med `user`, `guide`, `photos` och `logs`
- Storlek: 66285 byte, c:a 64,7 kB
- Frågor: 191

## Mätningar i M5

Vi mäter den tyngsta GraphQL-frågan, `AllaTurer`. Den hämtar 50 turer med `user`, `guide`, `photos` och `logs`. Samma databas med testdata används före och efter. Så mättes den i M4, se [Mätningar](#mätningar).

### N+1 med DataLoader

#### Före

Mätt på `main`, innan DataLoader.

- Databasfrågor: 190
- Storlek: 66732 byte

De 190 frågorna är:

- 1 fråga för listan
- 150 frågor för `user`, `photos` och `logs`, en per tur och relation
- 39 frågor för `guide`, bara för turer som har en guide

Antalet varierar något mellan omgångar med ny testdata. Ungefär var fjärde tur saknar guide.

#### Efter

- Databasfrågor: 5
- Storlek: 66765 byte

De 5 frågorna är 1 för listan och 1 per relation: `user`, `guide`, `photos` och `logs`. Storleken skiljer sig bara med `extensions` i svaret. Mätpunkterna läses nu ur MongoDB.

#### Mät själv

Kommandona skickar frågan och skriver ut svarets storlek i byte. Sedan visar dom raden `graphql AllaTurer: N databasfrågor` ur API-loggen. Antalet står också i svaret, under `extensions.databasfragor`.

In:

```sh
curl -s localhost:3001/graphql -H "Content-Type: application/json" -d '{"query":"query AllaTurer { tours(limit: 50) { id user { displayName } guide { title } photos { id } logs { recordedAt } } }"}' | wc -c
docker logs utpost-api | grep graphql
```

### Cachen i klienten

Klienten använder urql med `cacheExchange`, som svarar ur minnet på samma fråga med samma variabler.

- Hård omladdning av startsidan: 1 anrop (`Startsidan`)
- Turer: 1 anrop (`Turlistan`)
- Tillbaka till startsidan och fram till Turer igen: 0 nya anrop
- Storlek på `Turlistan`: 6551 byte, mot 278 kB för `/api/tours`, som vi har tagit bort (se [databas.md](databas.md))

#### Mät själv

Kommandona räknar hur många GraphQL-frågor API:et har kört och visar de fyra sista. Kör dom före och efter att du går mellan vyerna med webbläsarens bakåt- och framåt-knappar. Antalet gick här från 28 till 29.

In:

```sh
docker logs utpost-api | grep graphql | wc -l
docker logs utpost-api | grep graphql | tail -n 4
```

Logotypen i `MainHeader.vue` är medvetet en vanlig länk (`<a href="/">`). Den laddar om sidan, och en omladdning tömmer cachen. Använd därför bakåt- och framåt-knapparna när du mäter.

## Schema

Schemat finns i [schema.ts](../../api/src/graphql/schema.ts). Det är kontraktet mot klienten, med de namn klienten vill ha (`bodyHtml`) och inte Postgres kolumner (`body_html`).

- `User` har bara `id` och `displayName`. `password_hash` finns inte i schemat och kan därför inte läsas ut
- `!` lovar att fältet aldrig är null. `Tour.guide` och `guide(slug)` saknar `!`, eftersom en tur inte behöver ha en guide och en slug kan saknas
- `tours(limit)` har ett tak på 200. Observera att `popularGuides(limit)` saknar tak
- Svarstyperna i klienten skrivs för hand och kontrolleras inte mot frågan. Det tar vi i M5
