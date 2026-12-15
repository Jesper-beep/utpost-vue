---
title: "Utpost: rapport"
description: "Rapport om arbetet med Utpost vid taggen M12: skulderna vi ärvde, arkitekturen i dag, tre beslut, kända brister, kursmålen i repot och bidraget per person."
created: "2026-12-11"
published_date: "2026-12-11"
last_modified_date: "2026-12-15"
version: "1"
---

## Om rapporten

### Teamrepot

[utpost-vue](https://github.com/Jesper-beep/utpost-vue)

### Tagg

Rapporten beskriver koden vid taggen `M12`. Kursen är uppdelad i moment från M0 till M12, och varje moment har en tagg i repot.

### Teamet

- Adam
- Jesper
- Johan

## 1. Utpost före och efter

### Läget i dag

I [debt.md](debt.md) står 23 tekniska skulder som vi ärvde: 10 allvarliga och 13 mindre allvarliga. En teknisk skuld är en brist i koden som vi förr eller senare måste betala av, alltså rätta. I dag är 18 skulder betalda, 3 delvis betalda (skuld 7, 14 och 23) och 2 kvar (skuld 13 och 15).

På vägen bytte vi också webbklient. Den gamla React-appen är borttagen, och i dag finns bara Vue-klienten.

### Så läser du numren

En PR (pull request) är en begäran om att slå ihop en ändring med koden. Varje PR har ett nummer i teamrepot, till exempel [PR 70](https://github.com/Jesper-beep/utpost-vue/pull/70). Varje skuld har också en issue, ett ärende på GitHub med ett eget nummer.

### Allvarliga skulder

#### Skuld 1: sökningen gick att utnyttja

Det du skrev i sökrutan klistrades rakt in i SQL-frågan, så vem som helst kunde utnyttja sökningen för att se mer än den skulle visa (SQL-injektion).

##### Status

Betald

##### Rättad i

- PR 70

##### Koden i dag

- `api/src/services/guides.ts`

##### Länkar

- [Issue 2](https://github.com/Jesper-beep/utpost-vue/issues/2)

#### Skuld 2: lösenord sparades som klartext

API:et sparade lösenorden i klartext, alltså precis som användaren skrev dem. Den som kom åt databasen kunde läsa alla lösenord direkt.

##### Status

Betald. API:et sparar bara ett hashvärde av lösenordet (resultatet av en beräkning som inte går att köra baklänges), först med scrypt och nu med Argon2id.

##### Rättad i

- PR 70 (scrypt)
- PR 77 (Argon2id)

##### Koden i dag

- `api/src/lib/password.ts`

##### Länkar

- [Issue 3](https://github.com/Jesper-beep/utpost-vue/issues/3)

#### Skuld 3: hemligheter låg i koden

Databasens lösenord och nyckeln som signerar inloggningar låg direkt i `config.js`.

##### Status

Betald

##### Rättad i

- PR 47 (hemligheten flyttad ur koden)
- PR 63 (en ny hemlighet)

##### Koden i dag

- `api/src/config/env.ts`

##### Länkar

- [Issue 4](https://github.com/Jesper-beep/utpost-vue/issues/4)

#### Skuld 4: API:et skickade med lösenordet

API:et skickade tillbaka hela användarposten, även fältet med lösenordet.

##### Status

Betald

##### Rättad i

- PR 70

##### Koden i dag

- `api/src/lib/public-user.ts`

##### Länkar

- [Issue 5](https://github.com/Jesper-beep/utpost-vue/issues/5)

#### Skuld 5: vem som helst kunde ändra guider

Det gick att ändra en guide utan att logga in.

##### Status

Betald

##### Rättad i

- PR 70

##### Koden i dag

- `api/src/routes/guides/index.ts`

##### Länkar

- [Issue 6](https://github.com/Jesper-beep/utpost-vue/issues/6)

#### Skuld 6: vem som helst kunde radera turer

Vem som helst kunde radera en tur, utan att logga in och utan att äga den.

##### Status

Betald

##### Rättad i

- PR 70

##### Koden i dag

- `api/src/routes/tours/index.ts`
- `api/src/services/tours.ts`

##### Länkar

- [Issue 7](https://github.com/Jesper-beep/utpost-vue/issues/7)

#### Skuld 7: vem som helst kan läsa turer och mätpunkter

Turer, bilder och mätpunkter går att läsa utan inloggning.

##### Status

Delvis åtgärdad. E-postadresser och namn är inte längre synliga, och mätpunkterna kräver inloggning (PR 85). Turer, anteckningar och bilder kan däremot fortfarande läsas utan inloggning via GraphQL (ett frågespråk där klienten själv väljer vilka fält den vill hämta). Det är ett medvetet val från vår sida.

##### Koden i dag

- `api/src/routes/tours/index.ts`
- `api/src/graphql/resolvers.ts`

##### Länkar

- [known-issues.md](known-issues.md#turer-och-bilder-kan-läsas-utan-inloggning)
- [Issue 8](https://github.com/Jesper-beep/utpost-vue/issues/8)

#### Skuld 8: skadlig kod i en guide kunde köras

Text från en guide lades in på sidan utan kontroll, så skadlig kod kunde köras i besökarens webbläsare.

##### Status

Betald. Vue-klienten använder inte `v-html`, som lägger in HTML rakt på sidan. Webbservern nginx skickar dessutom headern `Content-Security-Policy` (CSP), som talar om för webbläsaren vilka skript som får köras.

En liten risk finns kvar: `RichText.vue` filtrerar inte länkar själv. Men API:et släpper bara igenom säkra länkar från CMS:et, systemet där redaktörerna skriver innehåll.

##### Rättad i

- PR 55 (CSP i nginx)
- PR 63 (React-appen borttagen)

##### Koden i dag

- `client/nginx/headers.conf`

##### Länkar

- [Issue 9](https://github.com/Jesper-beep/utpost-vue/issues/9)

#### Skuld 9: en stor bildstorlek slog ut API:et

API:et kontrollerade inte bredden och höjden som klienten skickade, så en enda stor bildstorlek kunde ta upp nästan allt minne.

##### Status

Betald. En bild får ha högst 50 000 000 pixlar. Bildbehandlingen körs dessutom i en Azure Function (en funktion i molnet som stängs av när ingen använder den), så en för stor bild slår inte längre ut API:et.

##### Rättad i

- PR 57 (gräns för antalet pixlar)
- PR 68 (bildbehandlingen i en Azure Function)

##### Koden i dag

- `functions/src/image.js`

##### Länkar

- [Issue 10](https://github.com/Jesper-beep/utpost-vue/issues/10)

#### Skuld 10: fel fick sidan att hänga

API:et skrev bara felen i sin logg, så sidan kunde bli stående och vänta på svar.

##### Status

Betald

##### Rättad i

- PR 70 (felhanterare)
- PR 74 (Express 5)

##### Koden i dag

- `api/src/middleware/error-handler.ts`

##### Länkar

- [Issue 11](https://github.com/Jesper-beep/utpost-vue/issues/11)

### Mindre allvarliga skulder

#### Skuld 11: startsidan behövde fem anrop

Startsidan i React-appen gjorde fem anrop innan allt var klart. Vue-klienten behövde fyra av dom, eftersom `/api/health` inte följde med när vi bytte klient.

##### Status

Betald. Startsidan hämtar sitt innehåll med en enda GraphQL-fråga. Sedan PR 82 hämtar notisraden sina notiser med en egen fråga på varje sida.

##### Rättad i

- PR 60 (en GraphQL-fråga)

##### Koden i dag

- `client/src/views/HomeView.vue`

##### Länkar

- [Issue 12](https://github.com/Jesper-beep/utpost-vue/issues/12)

#### Skuld 12: formulär kunde skicka felaktiga uppgifter

Formulär kunde skicka tomma eller felaktiga uppgifter, och API:et sa inte alltid vad som blev fel.

##### Status

Betald. API:et kontrollerar indatan med Zod (ett bibliotek för validering) och talar om vilket fält som är fel. Formulären visar felet vid rätt fält.

##### Rättad i

- PR 70 (Zod)
- PR 77 (felen visas per fält i formulären)

##### Koden i dag

- `shared/src/schemas/authentication.ts`
- `api/src/middleware/error-handler.ts`

##### Länkar

- [Issue 13](https://github.com/Jesper-beep/utpost-vue/issues/13)

#### Skuld 13: guider som inte ska synas kan öppnas

Opublicerade guider går att öppna.

##### Status

Kvar. API:et filtrerar bort opublicerade guider bara i listan över populära guider.

##### Koden i dag

- `api/src/services/guides.ts`

##### Länkar

- [known-issues.md](known-issues.md#opublicerade-guider-går-att-öppna)
- [Issue 14](https://github.com/Jesper-beep/utpost-vue/issues/14)

#### Skuld 14: besökaren får inte alltid veta att något gick fel

När ett anrop misslyckas visar klienten inte alltid något felmeddelande.

##### Status

Delvis betald. Startsidan, profilsidan, sidan för en tur och formulären visar fel. Guidelistan och guidesidan hämtar data med `bigFetch`, som bara loggar felet. Turlistan använder urql (biblioteket som skickar GraphQL-frågor från webbläsaren), men visar inte felet.

##### Delvis rättad i

- PR 60
- PR 63
- PR 77
- PR 85

##### Koden i dag

- `client/src/utils/bigFetch.ts`

##### Länkar

- [Issue 15](https://github.com/Jesper-beep/utpost-vue/issues/15)

#### Skuld 15: profilsidan hämtar alla turer

Profilsidan hämtar alla turer och filtrerar fram användarens egna i webbläsaren.

##### Status

Kvar. Sidan frågar efter 200 turer, eftersom GraphQL-API:et inte kan filtrera turer per användare.

##### Koden i dag

- `client/src/components/ProfileArticle.vue`

##### Länkar

- [known-issues.md](known-issues.md#profilsidan-hämtar-200-turer)
- [Issue 16](https://github.com/Jesper-beep/utpost-vue/issues/16)

#### Skuld 16: turlistan gjorde över 200 databasfrågor

För 50 turer hämtade API:et ägaren, guiden, bilderna och mätpunkterna en tur i taget.

##### Status

Betald. I GraphQL använder API:et DataLoader, ett bibliotek som slår ihop många små databasfrågor till en. I REST hämtade API:et allt med en enda fråga, men den läsningen är borttagen. Ett test kontrollerar att API:et klarar turlistan i GraphQL, med användaren för varje tur, på högst två databasfrågor.

##### Rättad i

- PR 61 (DataLoader)
- PR 77 (en fråga i REST)

##### Koden i dag

- `api/src/graphql/loaders.ts`
- `api/tests/graphql/server.test.ts`

##### Länkar

- [Issue 17](https://github.com/Jesper-beep/utpost-vue/issues/17)

#### Skuld 17: inloggningen gällde i trettio dagar

En token (ett bevis på att du har loggat in) gällde i trettio dagar och låg kvar i webbläsaren.

##### Status

Betald. Token gäller nu en timme och ligger bara i minnet.

##### Rättad i

- PR 70

##### Koden i dag

- `api/src/lib/token.ts`
- `client/src/lib/token.ts`

##### Länkar

- [Issue 18](https://github.com/Jesper-beep/utpost-vue/issues/18)

#### Skuld 18: det gick inte att skapa konto på webbplatsen

API:et hade stöd för att skapa konto, men webbplatsen saknade sidan.

##### Status

Betald

##### Rättad i

- PR 47

##### Koden i dag

- `client/src/views/RegisterView.vue`

##### Länkar

- [Issue 19](https://github.com/Jesper-beep/utpost-vue/issues/19)

#### Skuld 19: sökord med `&` och `#` gav fel resultat

Sökningen delade upp texten vid `&`, och ett `#` gjorde att resten av sökordet inte nådde API:et.

##### Status

Betald. Klienten filtrerar guiderna i minnet och bygger ingen sökadress.

##### Rättad i

- PR 39
- PR 63

##### Koden i dag

- `client/src/components/GuideList.vue`

##### Länkar

- [Issue 20](https://github.com/Jesper-beep/utpost-vue/issues/20)

#### Skuld 20: ett databasverktyg var installerat men oanvänt

Drizzle (ett bibliotek för databasfrågor i TypeScript) fanns i `package.json` men användes inte.

##### Status

Betald. Nu ställer API:et sina frågor mot Postgres med Drizzle.

##### Rättad i

- PR 77

##### Koden i dag

- `api/src/db/postgres.ts`
- `api/drizzle/`

##### Länkar

- [Issue 21](https://github.com/Jesper-beep/utpost-vue/issues/21)

#### Skuld 21: andra webbplatser kunde anropa API:et

API:et tillät anrop från vilken webbplats som helst.

##### Status

Betald. Ett test kontrollerar att svaret saknar headern `access-control-allow-origin`.

##### Rättad i

- PR 70 (paketet `cors` borttaget)

##### Koden i dag

- `api/src/app.ts`
- `api/tests/app.test.ts`

##### Länkar

- [Issue 22](https://github.com/Jesper-beep/utpost-vue/issues/22)

#### Skuld 22: API:et tog emot förfrågningar på 50 MB

En förfrågan fick vara upp till 50 MB stor.

##### Status

Betald. Gränsen är 1 MB för JSON, och bilduppladdningen har en egen gräns på 10 MB. Är förfrågan för stor svarar API:et med HTTP-statuskod 413.

##### Rättad i

- PR 57 (gränserna 1 MB och 10 MB)
- PR 70 (svaret med HTTP-statuskod 413)

##### Koden i dag

- `api/src/app.ts`
- `api/src/routes/photos/index.ts`

##### Länkar

- [Issue 23](https://github.com/Jesper-beep/utpost-vue/issues/23)

#### Skuld 23: hänvisningar till borttagna poster blir kvar

När en tur, guide eller bild togs bort kunde andra poster fortsätta peka på den.

##### Status

Delvis betald. Tack vare främmande nycklar (kopplingar mellan tabeller som databasen själv håller koll på) tar Postgres bort turens rader i `tour_logs` och turens bilder när turen raderas. Men mätpunkterna i MongoDB blir kvar när turen raderas.

##### Delvis rättad i

- PR 77

##### Koden i dag

- `api/drizzle/0000_init.sql`

##### Länkar

- [Issue 24](https://github.com/Jesper-beep/utpost-vue/issues/24)

## 2. Arkitekturen i dag

Utpost består av fyra delar: Vue-klienten i `client/`, API:et i `api/`, bildfunktionen i `functions/` och delad kod i `shared/`.

```mermaid
flowchart LR
  W[Webbläsare] --> N[client: nginx och Vue]
  N -->|/api och /graphql| A[api: Express och GraphQL]
  A --> P[(Postgres)]
  A --> M[(MongoDB)]
  A --> C[Contentful]
  A --> F[Azure Function: sharp]
```

### Från webbläsare till databas

En förfrågan går först till nginx. Webbservern skickar Vue-klientens filer till webbläsaren och vidarebefordrar anrop till `/api` och `/graphql` till API:et. Där kontrollerar Zod indatan, och services (koden med logik och databasfrågor) hämtar eller sparar datan. Skrivningar går via REST, och läsningar går mest via GraphQL.

### Data och innehåll

Postgres lagrar användare, guider, turer och bilder, och MongoDB lagrar turernas mätpunkter. Services frågar Postgres med Drizzle och MongoDB med MongoDB:s egen drivrutin. Contentful är vårt CMS och levererar notiser och guidetexter.

### Bilder och driftsättning

En uppladdad bild går via API:et till bildfunktionen, som skapar olika varianter av bilden med `sharp`. Pipelinen (automatiska steg i GitHub Actions) kör kontroller och tester på varje PR. När en PR slås ihop med `main` byter pipelinen containeravbildningen i Azure Container Apps och publicerar funktionen.

## 3. Tre beslut vi står för

### GraphQL kompletterar REST

#### Beslutet

GraphQL kompletterar REST. Först flyttade vi bara läsningar som krävde flera REST-anrop till `/graphql`. Den 1 december bestämde vi att alla läsningar ska gå dit. Skrivningar som inloggning och uppladdning stannar i REST.

#### Alternativet

Alternativet var att flytta även skrivningarna till GraphQL. Men inloggning är ett enda anrop och bilder skickas som filer, så dom vinner inget på GraphQL. Läsningarna vann däremot: i M4 gick startsidan från fyra anrop till ett, och i M5 minskade DataLoader turlistans databasfrågor i GraphQL från 191 till 5.

#### Priset

Vi underhåller två API-stilar. Skrivningar via REST uppdaterar inte urql:s cache (svaren som urql sparar), så klienten måste själv hämta om datan efter en skrivning.

#### Läs mer

- [api-stil.md](decisions/api-stil.md)

### Turer i Postgres, mätpunkter i MongoDB

#### Beslutet

Turerna stannar i Postgres, och bara mätpunkterna ligger i MongoDB. Kursen krävde MongoDB i M5, så vi flyttade mätpunkterna dit och läser dom via GraphQL.

#### Alternativet

Alternativet var att flytta hela turen till ett dokument i MongoDB. Men det hade bara sparat ungefär 16 % utrymme (544 kB mot 648 kB) och hade krävt att vi flyttade all data.

#### Priset

Vi har två databaser att sköta. Seedningen, som fyller databasen med testdata, skriver fortfarande mätpunkterna till tabellen `tour_logs` i Postgres. Därför måste vi köra `npm run migrate:logs` efter varje seedning, så att mätpunkterna kommer in i MongoDB.

#### Läs mer

- [databas.md](decisions/databas.md)

### Bildbehandlingen körs i en Azure Function

#### Beslutet

Vi flyttade bildbehandlingen från API:et till en Azure Function. Sedan mätte vi hur länge `/api/health` (en adress som svarar att API:et är igång) dröjde med svaret medan tio bilder laddades upp samtidigt. När API:et själv behandlade bilderna dröjde svaret som längst 1 215 ms, och med funktionen 25 ms. Båda siffrorna är medianen av fem körningar i Docker.

#### Alternativet

Alternativet var Serverless Framework. Vi valde bort det eftersom tillägget för Azure inte längre underhålls.

#### Priset

Bildbehandlingen tar ungefär 19 sekunder per bild i Azure, och API:et väntar på svaret. För användaren tar uppladdningen alltså lika lång tid som förut.

Bilderna sparas dessutom på API:ets disk. I stagingmiljön, vår generalrepetition före produktion, finns ingen volym (lagring som överlever en omstart av containern), så bilderna försvinner vid en omstart.

#### Läs mer

- [serverless.md](decisions/serverless.md)

## 4. Kända brister och vad vi hade gjort annorlunda

Alla kända brister, med plats i koden, står i [known-issues.md](known-issues.md).

### De viktigaste bristerna

- Vem som helst kan läsa turer och bilder utan att logga in
- Opublicerade guider går att öppna
- Stagingmiljön saknar volym och backup, så databaserna och bilderna försvinner när appen har skalat ner till noll och startar igen

### Det vi vet nu

#### Inloggning som överlever en omladdning

Eftersom token bara ligger i minnet blir användaren utloggad varje gång sidan laddas om. En refresh-token i en `httpOnly`-cookie (en cookie som JavaScript på sidan inte kan läsa) hade skyddat inloggningen och ändå låtit användaren vara kvar inloggad. Med det vi vet nu hade vi byggt den från början, tillsammans med skydd mot CSRF (när en annan webbplats får webbläsaren att skicka anrop i användarens namn).

#### Migreringar

API:et kör migreringarna (skript som ändrar databasens tabeller) när det startar, eftersom databaserna i Azure startar i vilken ordning som helst. Det fungerar med en instans. Startar flera instanser samtidigt kan dom däremot köra migreringarna parallellt. I produktion hade vi kört migreringarna i ett eget steg före driftsättningen och använt hanterade databaser med backup.

#### Dokumenten

Dokumenten halkade efter koden. I PR 78 lade vi till en gräns för frågedjup i GraphQL (hur många nivåer en fråga får gå ner), men `security.md` och `backend.md` fortsatte att säga att gränsen saknades. Vi fick rätta dokumenten i efterhand. Hade vi uppdaterat dom i samma PR som koden hade dom stämt hela tiden.

#### Läsningar via GraphQL

Först den 1 december bestämde vi att alla läsningar ska gå via GraphQL. Guidelistan och guidesidan hämtar fortfarande data med `bigFetch`, som döljer fel. Tursidan har vi redan flyttat till GraphQL. Hade vi bestämt principen redan i M4, när GraphQL kom in, hade vi sluppit två sätt att läsa data.

## 5. Kursmålen i repot

Under varje kursmål listar vi PR:er, filer och dokument där målet syns.

### Fullstack 10 - Planera och implementera datalagring med SQL och/eller NoSQL

#### Pull requests

- PR 61 (mätpunkter i MongoDB)
- PR 77 (schema och migreringar med Drizzle)

#### Filer

- `api/src/db/schema/`
- `api/drizzle/`
- `api/src/db/migrate-logs.ts`

#### Beslut

- [databas.md](decisions/databas.md)

### Fullstack 11 - Planera och implementera ett GraphQL-API

#### Pull requests

- PR 60 (GraphQL)
- PR 61 (DataLoader)

#### Filer

- `api/src/graphql/`
- `api/tests/graphql/server.test.ts`

#### Beslut

- [api-stil.md](decisions/api-stil.md)

### Fullstack 12 - Genomföra utveckling i TypeScript inom fullstackutveckling

#### Pull requests

- PR 41 (TypeScript-upplägget och `shared/`)
- PR 77 (API:et omskrivet till TypeScript)

#### Filer

- `shared/src/`
- `api/src/`

#### Dokument

- [backend.md](backend.md)

### Fullstack 13 - Identifiera och tillämpa AI-verktyg säkert, etiskt och hållbart

#### Pull requests

- PR 81 (AI-skripten och AI-granskningen)
- PR 82 (granskningen utvärderad)

#### Filer

- `scripts/ai-checks/`
- `.github/workflows/ai-review.yml`

#### Dokument

- [ai-in-pipeline.md](ai-in-pipeline.md)

### Fullstack 14 - Analysera och förebygga OWASP-sårbarheter genom säkra kodmönster

#### Pull requests

- PR 70 (säkerhetsarbetet i M8)

#### Filer

- `.zap/rules.tsv`
- Testerna i `api/tests/`

#### Dokument

- [security.md](security.md)

### Fullstack 15 - Tolka och anpassa AI-genererad kod i valt ramverk

#### Pull requests

- PR 82 (NoticeBar, genererad med AI och anpassad)
- PR 86 (NoticeBar omgjord)

#### Fil

- `client/src/components/NoticeBar.vue`

#### Dokument

- [ai-in-pipeline.md](ai-in-pipeline.md#den-genererade-komponenten)

### Fullstack 16 - Genomföra routing och state management i valt ramverk

#### Pull requests

- PR 37 (routern)
- PR 61 (urql med cache)

#### Filer

- `client/src/router/index.js`
- `client/src/urql.ts`
- `client/tests/routing/`

#### Dokument

- [performance.md](performance.md) (`<Suspense>`)

### Fullstack 17 - Genomföra utveckling av en webbtjänst i valt ramverk

#### Pull requests

- PR 74 (Express 5)
- PR 77 (backenden uppdelad i routes och services)

#### Filer

- `api/src/routes/`
- `api/src/services/`
- `api/tests/`

#### Dokument

- [backend.md](backend.md)

### Fullstack 18 - Integrera och arbeta med headless CMS i fullstackprojekt

#### Pull requests

- PR 75 (Contentful)

#### Filer

- `api/src/cms/contentful.js`
- `api/src/routes/notices/`

#### Beslut

- [cms.md](decisions/cms.md)

## 6. Bidrag per person

### Vi arbetade tillsammans

Vi träffades varje vecka och arbetade tillsammans. Därför visar git inte hela bilden av vem som gjorde vad. Listorna nedan bygger på vem som öppnade varje PR och vem som skrev commits i den.

### Adam

- [PR 61](https://github.com/Jesper-beep/utpost-vue/pull/61): DataLoader för turlistan, mätpunkter i MongoDB och urql i klienten
- [PR 74](https://github.com/Jesper-beep/utpost-vue/pull/74): Express 5 och hastighetsbegränsning
- [PR 77](https://github.com/Jesper-beep/utpost-vue/pull/77): backenden omskriven i TypeScript med Drizzle och Argon2id
- [PR 82](https://github.com/Jesper-beep/utpost-vue/pull/82): NoticeBar, genererad med AI och anpassad till projektet

### Jesper

- [PR 27](https://github.com/Jesper-beep/utpost-vue/pull/27): den första pipelinen och kontrollen av kodstilen
- [PR 46](https://github.com/Jesper-beep/utpost-vue/pull/46): guidesidan med `bigFetch`, tillsammans med Johan
- [PR 68](https://github.com/Jesper-beep/utpost-vue/pull/68): bildfunktionen med `sharp` i en Azure Function
- [PR 70](https://github.com/Jesper-beep/utpost-vue/pull/70): säkerhetsarbetet i M8, bland annat skanningen med ZAP och Trivy, tillsammans med Adam
- [PR 75](https://github.com/Jesper-beep/utpost-vue/pull/75): Contentful för notiser och guidetexter, tillsammans med Adam

### Johan

- [PR 37](https://github.com/Jesper-beep/utpost-vue/pull/37): turerna och routern i Vue-klienten
- [PR 48](https://github.com/Jesper-beep/utpost-vue/pull/48): enhetstester för `distanceKm`
