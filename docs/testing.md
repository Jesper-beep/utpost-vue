---
title: "Teststrategi"
description: "Teststrategi för Team 6 i kursen Avancerad frontend-utveckling. Del av M2-momentet. Uppdaterad i M5 med integrationstester för API:et och i M7 med tester för bilduppladdningen."
created: "2026-10-06"
published_date: "2026-10-06"
last_modified_date: "2026-12-15"
version: "5"
---

Utöver rena "funktionstester" som kontrollerar komponenter, datahämtningar (fetch) och liknande, vill vi även testa sådant som vi tror att många missar, exempelvis: har varje sida en titel och är den unik? Hygienfaktorer med andra ord.

I dagsläget skrapar vi endast på ytan, men kommer under projektets gång addera tester med exempelvis "mock API" samt testa säkerheten kring inloggat läge.

## Uppdatering 25 november 2026

Backenden är omarbetad, se [dokumentet om backenden](backend.md). Resten av det här dokumentet beskriver API:ets tester som de var före omarbetningen.

- API:ets tester ligger nu bara i `api/tests`, i samma mappstruktur som `api/src`. GraphQL-testet ligger i `tests/graphql/server.test.ts`, och `tests/photos.test.ts` är flyttat till `tests/routes/photos/index.test.ts`, där det körs mot den riktiga databasen med bara bildfunktionen ersatt
- Testet för `handleUnhandledRejection` är borttaget, eftersom `lib/unhandledRejection.js` är borttaget
- Nya tester täcker hastighetsbegränsningen (HTTP-statuskod 429), ett avstånd som inte är ett tal och ett svar från bildfunktionen med fel form

## Uppdatering 14 december 2026

- `components/TourArticle.test.ts` har skrivits om eftersom tursidan nu hämtar turen med urql i stället för `bigFetch`. Testet täcker även mätpunkterna, en tur som inte finns och felhantering
- Mätpunkterna är `null` utan inloggning. GraphQL-testet i `server.test.ts` skickar därför med en token när det hämtar dem
- `GET /api/tours`, `GET /api/tours/latest` och `GET /api/tours/:id` har tagits bort. Tester som tidigare anropade dessa rutter kontrollerar nu att de svarar med HTTP-statuskod 404
- Avsnitten [Vyer med genererade typer](#vyer-med-genererade-typer) och [Typkontrollen fångar ett borttaget fält](#typkontrollen-fångar-ett-borttaget-fält) tillhör M5 och har flyttats från README

## Uppdatering 15 december 2026

Listan under [Nuvarande tester](#nuvarande-tester) är inte komplett och saknar flera av de tester som finns i dag. Dessutom innehåller avsnittet [Så testar du](#så-testar-du) felaktig information om hur `npm test` fungerar.

### Köra testerna

- `npm test` kör både klientens och API:ets tester, så databaserna måste vara igång. Vill du bara köra klientens tester använder du `npm run test:client`
- Skriptens tester ligger i `scripts/ai-checks/tests` och körs med `npm run test:scripts`

### Tester för inloggat läge

Avsnittet [Säkerhet](#säkerhet) säger att GraphQL saknar tester för inloggat läge. Det stämmer inte längre. Utöver mätpunkterna kontrollerar `server.test.ts` att `notices(preview: true)` nekas utan inloggning och för en medlem.

### Tester som saknas i listan

Testfilerna nedan finns, men står inte under Nuvarande tester.

#### Klienten

- `components/`: `MainHeader`, `MainNav`, `NoticeBarLoader`, `NoticeList`, `ProfileArticle` och `RichText`
- `lib/redirect.test.ts`
- `views/`: `ProfileView` och `RegisterView`
- `client/src/views/LoginView.test.ts`, som ligger bredvid vyn

#### API:et

- `tests/app.test.ts` och `tests/cms/contentful.test.js`
- `tests/graphql/depth-limit.test.ts`, `tests/middleware/cache-control.test.ts` och `tests/middleware/rate-limit.test.ts`
- `tests/routes/`: `cms`, `guides`, `login`, `signup` och `tours`, med en `index.test.ts` var

#### Skripten

- `scripts/ai-checks/tests/`: `ai-review`, `ai-test` och fyra tester under `lib/`

## Så testar du

Klientens tester ligger i `client/tests`. API:ets tester ligger i `api/tests` och `api/src/graphql`. Kör följande nervkittlande kommando från roten av projektet för att testa klienten:

```sh
npm test
```

API:ets tester kräver att databaserna är igång, seedade och migrerade (se [README](../README.md)). Kör dem med:

```sh
npm run test:api
```

Bildfunktionens tester ligger i `functions/src`. De behöver inga databaser. Kör dem med:

```sh
npm --prefix functions test
```

CI kör dem i SlopChecker2000, på alla tre operativsystemen.

## Typ av tester eller "nivåer" samt beslut

Vi testar klienten och API:et med Vitest på nivåerna enhet, struktur, regression och integration. Vi har inga krav på täckning och mockar API:et när vi skriver klientens tester. Kritiska delar prioriteras med sunt förnuft.

### Enhetstester

Just nu testar vi hjälpfunktionerna för turer (`elevationGain` och `distanceKm`) och knappkomponenten `BaseButton`. Varje del testas för sig, utan att resten av appen behövs.

### Regressionstester

Ett regressionstest skrivs när en bugg har hittats och rättats, för att den inte ska komma tillbaka. Det ska misslyckas utan rättningen och lyckas med den. Vårt första gäller skuld 10 i [skulddokumentet](debt.md) och testar att API:et loggar fel som inte hanteras.

### Struktur

Just nu testar vi att routerns länkar och sidtitlar hänger ihop: att varje länk och titel är unik, att länkarna är skrivna på samma sätt och att varje sida får titeln " - Utpost" (även kallat "brand suffix"). Testerna går igenom alla routes, så en ny sida testas automatiskt. Det är våra hygienfaktorer.

### Integrationstester

Integrationstesterna skickar riktiga GraphQL-frågor till API:et. Frågorna läser och skriver i Postgres och MongoDB, inte i en mock.

Klientens tester mockar `useQuery`, så ingen resolver körs och ingen databas svarar. De kan därför inte se att en fråga kostar 51 databasfrågor i stället för 2.

Testerna anropar `yoga.fetch` direkt. Då behövs ingen server och ingen port. Frågan körs genom samma schema, samma resolvers och samma databaser som när webbläsaren frågar.

### Säkerhet

Planerad, men än så länge har vi bara ett test för inloggat läge: `createTour` utan token nekas. Vi vill testa mer kring inloggningen.

#### Uppdatering 20 november 2026

Vi har tagit bort mutationen `createTour` och testet för den. Det finns inget test för inloggat läge i GraphQL längre.

## Nuvarande tester

Sökvägarna utgår från `client/tests`, utom under API som utgår från `api`. Funktionens test står med sökväg från roten.

### Komponenter

#### `components/BaseButton.test.ts`

Testar knappkomponenten `BaseButton`.

- Visar texten från slotten
- Är en `button` med `type=button` som standard
- Använder `type=submit` när det väljs
- Är `primary` som standard
- Får klassen för vald variant och inte klassen för `primary`
- Är en länk (`a`) när `to` är satt

##### Utdrag från koden

```typescript
it("får klassen för vald variant", () => {
  const wrapper = mount(BaseButton, {
    props: {
      variant: "secondary",
    },
  });
  expect(wrapper.classes()).toContain("button--secondary");
  expect(wrapper.classes()).not.toContain("button--primary");
});
```

#### `components/PhotoUploader.test.ts`

Testar bilduppladdningen `PhotoUploader`. `uploadPhoto` är mockad, så ingen bild skickas på riktigt.

- Går inte att ladda upp innan en bild är vald
- Skickar vald bild och tur till uppladdningen och meddelar att den är klar
- Gömmer Debug info tills man öppnar den
- Visar svaret från bildfunktionen under Debug info
- Visar att bilden laddas upp och går inte att skicka igen under tiden
- Visar felet och meddelar inte att bilden är klar när uppladdningen misslyckas

#### `components/PhotoDebugInfo.test.ts`

Testar att svaret från bildfunktionen visas med rubriker och underrubriker.

- Har en rubrik för tider, bildfunktionen och varianter
- Visar tiderna under egna underrubriker
- Visar vilken instans bildfunktionen körde på
- Visar om det var en kallstart (Ja eller Nej)
- Visar dimension och storlek under en rubrik för varje variant

#### `components/TourArticle.test.ts`

Testar turens sida: bilderna och uppladdningen. `bigFetch` och `PhotoUploader` är ersatta.

- Visar turens bilder, och säger till när turen saknar bilder
- Visar uppladdningen bara för turens ägare, inte för andra och inte utan inloggning
- Lägger till den uppladdade bilden bland bilderna

### Bibliotek/delade grejer

#### `lib/tours.test.ts`

Testar hjälpfunktionerna för turer i `src/lib/tours`.

`elevationGain`:

- Summerar bara stigningar, inte nedförsbackar
- Ger 0 för en tur utan mätpunkter
- Hoppar över mätpunkter utan höjd i stället för att räkna dem som noll

`distanceKm`:

- Avrundar `distance_m` till km korrekt
- Ger 0 för en tom tur
- Ger 0 för `undefined` och `null`

##### Utdrag från koden

```typescript
it("hoppar över mätpunkter utan höjd i stället för att räkna dem som noll", () => {
  expect(elevationGain([log(100), log(null), log(150)])).toBe(50);
});
```

### Routing

#### `routing/routing.test.ts`

Testar att routerns länkar hänger ihop.

- Varje länk är unik
- Varje namn på en länk är unikt
- Varje länk använder bara gemener och inga mellanrum
- Okända länkar leder till `NotFound`

##### Utdrag från koden

```typescript
it("okända länkar leder till NotFound", async () => {
  await router.push("/my-fingers-into-my-eyes");
  expect(router.currentRoute.value.name).toBe("NotFound");
});
```

#### `routing/titles.test.ts`

Testar sidtitlarna för alla routes.

- Varje sida har en sidtitel
- Varje sidtitel är unik
- Sidtitlar innehåller varken `undefined`, `null` eller onödiga mellanrum
- Varje länk ger en dokumenttitel som slutar på `- Utpost`. Ett testfall skapas per route, så nya sidor testas automatiskt.

##### Utdrag från koden

```typescript
it.each(routes.map((route) => toUrl(route.path)))(
  "%s har ändelsen - Utpost",
  async (url) => {
    document.title = "";
    await router.push(url);
    expect(document.title).toMatch(/ - Utpost$/);
  },
);
```

### Vyer med genererade typer

- `HomeView`: använder frågan `Startsidan`, testad i `client/tests/views/HomeView.test.ts`
- `TourList` (i `TourListView`): använder frågan `Turlistan`, testad i `client/tests/components/TourList.test.ts`

Vi skriver frågorna med `graphql(...)`, och codegen genererar typerna från schemat i `client/src/gql/`. Båda testerna ersätter `@urql/vue` med en låtsasversion. Här är de sista raderna från `npm test` i klienten:

```text
 Test Files  6 passed (6)
      Tests  32 passed (32)
   Start at  12:40:50
   Duration  628ms (environment 65%, import 17%, tests 12%, transform 6%, worker 1%)
```

### Typkontrollen fångar ett borttaget fält

`npm run typecheck` kör `codegen` först. Vi testade att ta bort `lengthKm` från `type Guide` i `api/src/graphql/schema.ts` på en separat branch. Kommandot avbröts med följande fel:

```text
GraphQL Document Validation failed with 2 errors;
    Error 0: Cannot query field "lengthKm" on type "Guide".
      at client/src/views/HomeView.vue:10:4

  Error 1: Cannot query field "lengthKm" on type "Guide".
      at client/src/views/HomeView.vue:19:4
One or more errors occurred, no files were generated.
```

Branchen slogs aldrig ihop med main och har sedan tagits bort.

### API

#### `tests/lib/unhandledRejection.test.ts`

Regressionstest för skuld 10 i [skulddokumentet](debt.md). Testar `handleUnhandledRejection` i `api/src/lib/unhandledRejection.js`.

- Loggar ett ohanterat fel med `console.error`, tillsammans med felmeddelandet

##### Utdrag från koden

```typescript
it("loggar ett ohanterat fel med console.error", () => {
  const logger = { error: vi.fn() };
  handleUnhandledRejection(new Error("databasen svarar inte"), logger);
  expect(logger.error).toHaveBeenCalledWith(
    "Ohanterat fel:",
    "databasen svarar inte",
  );
});
```

#### `tests/photos.test.ts` och `tests/imageFunction.test.ts`

Testar att API:et lämnar bildbehandlingen till bildfunktionen. Funktionen och databasen är mockade, men filerna sparas på riktigt i en tillfällig mapp.

- Ger 413 för en bild över 10 MB, 404 för en tur som inte finns och 403 för någon annans tur, utan att anropa bildfunktionen
- Sparar varianterna och svarar med mått och tider, men utan bilddata
- Ger 400 när bildfunktionen avvisar bilden och 502 när den inte går att nå
- Tar bort filerna igen när bilden inte kan sparas i databasen
- `requestPhotoProcessing` skickar nyckeln i `x-functions-key`, avvisar svar med en nyckel som kan peka utanför uppladdningsmappen och misslyckas utan nätanrop när adressen saknas

#### `functions/src/image.test.js`

Testar bildbehandlingen i bildfunktionen, med riktiga bilder som `sharp` skapar.

- Skapar bilden som 16:9 i alla storlekar
- Godkänner en bild som är lagrad stående men ska visas liggande
- Avvisar en bild över 50 MP, en bild som är för liten, ett bildformat som inte stöds och data som inte är en bild

Kör dem med `npm --prefix functions test`.

#### `src/graphql/server.test.js`

Integrationstester för GraphQL-API:et, mot riktiga Postgres och MongoDB.

- Turlistan ger 50 turer med vem som gick, för högst två databasfrågor (regressionstest för N+1)
- En guide som inte finns är `null`, inte ett fel
- Ett fält som inte finns ger `errors`, med statuskod 200
- `createTour` utan token nekas med koden `UNAUTHENTICATED`
- `createTour` med token skapar turen i den inloggades namn
- Mätpunkterna kommer från MongoDB och är lika många som raderna i Postgres

Testet som skapar en tur städar efter sig. Det raderar turen när det är klart.

##### Uppdatering 20 november 2026

Vi har tagit bort mutationen `createTour`. Testerna för att `createTour` nekas utan token och skapar en tur med token finns inte längre, och inte heller städningen efter dem.

##### Utdrag från koden

```javascript
expect(extensions.databasfragor).toBeLessThanOrEqual(2);
```

##### Körning

Sista raderna ur `npm run test:api`. Själva integrationstesterna tog 95 ms.

```text
 Test Files  3 passed (3)
      Tests  10 passed (10)
   Start at  12:59:22
   Duration  926ms (tests 55%, import 39%, transform 5%, worker 1%)
```

Raden `Tests` räknar även de fyra övriga testen i `api/tests`.

##### Regressionstestet utan rättningen

Vi kopplade bort DataLoader i `Tour.user`, en fråga per tur som i M4. Då kostade turlistan 51 databasfrågor. Bara det testet misslyckades. Felet:

```text
AssertionError: expected 51 to be less than or equal to 2
```

## När får en PR mergas?

- Specifik, uppdaterad branch
- Minst en "approver"
- Alla tester gröna

För mer information, se [stegen i pipeline.md](pipeline.md)

## Buggfixar

När vi jobbar med [skulddokumentet](debt.md) eller att vi i gruppen upptäcker en bugg, gör vi enligt följande:

- Ny branch
- Checkar "issue-brädet"
- Följer stegen för en vanlig PR
- Små, uppenbara buggar kan rättas utan större ansträngning

En buggfix kräver inte ett misslyckat test, men: en löst bugg kräver ett lyckat test!

## Vad som (kanske) inte går att testa

Vi är överens i gruppen att vi gärna vill testa sånt som användaren ser och interagerar med, så som tillgänglighet.

Men även sånt som vi utvecklare arbetar med, så som konventioner kring CSS med mera.

Vi har valt att inte sätta en täckningsgrad, eftersom det för oss just nu bara hade varit ett godtyckligt tal.

## Så valde vi (att testa)

Testning är nytt för oss, så vi valde mellan många alternativ, som att testa allt, eller bara välja lite? Vi har börjat smått i alla fall!

Ska vi skapa stora tester? Eller många små? Vill vi testa DOM-en? Superstrikta-tester?

Vi var i alla fall överens om att börja smått - och det har vi gjort!

## Övrigt och allmänt kring tester

Vi i gruppen vill såklart testa så mycket som möjligt, i den utsträckning det är rimligt.

Således har vi inga krav på täckning eller några strikta regler. Exempelvis för typer av test.

Vi låter vårt sunda förnuft och vår nyfikenhet guida oss genom projektet.

Just kring ämnet konsekvenser, och det vi samlat i skulddokumentet har öppnat våra ögon för vad som kan hända om man inte noga kontrollerar kritiska delar, såsom inloggning, filuppladdningar med mera.

I detta delmoment har vi prioriterat "lätta tester", men hoppas kunna fördjupa oss framgent.

En konsekvens, som vi alla är överens om just nu, är att alla dessa verktyg som vi använder skapar merjobb - och kanske rent av tar från kod-tid!
