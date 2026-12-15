---
title: "Kända brister"
description: "Brister i Utpost som vi känner till och medvetet har lämnat kvar, med plats i koden, följd och vad vi skulle göra härnäst."
created: "2026-12-11"
published_date: "-"
last_modified_date: "2026-12-15"
version: "1"
---

Läget vid `M12`, tisdag 15 december 2026. Ingen av bristerna nedan är kritisk: appen går att nå, inloggningen fungerar och ingen känd sårbarhet står öppen. Stagingmiljön tappar data när appen startar om. Det är ett val, se [stagingmiljön saknar volym och backup](#stagingmiljön-saknar-volym-och-backup).

Vi kontrollerade varje punkt mot koden den 11 december 2026, och ändringarna den 14 december 2026 är införda. Skulderna från [debt.md](debt.md) står med sitt nummer, och dom andra bristerna har inget skuldnummer.

## Åtkomst och inloggning

### Turer och bilder kan läsas utan inloggning

Det här är skuld 7 ([issue 8](https://github.com/Jesper-beep/utpost-vue/issues/8)). Turer, anteckningar och bilder går att läsa utan inloggning, via GraphQL-frågorna `tours` och `tour` (`api/src/graphql/resolvers.ts`). Bildfilerna går att hämta från `/uploads` (`api/src/app.ts`). Mätpunkterna (GPS-punkter, höjd och puls) kräver inloggning, eftersom `Tour.logs` är `null` utan token.

Vi tog bort tre läsningar i REST (`api/src/routes/tours/index.ts`). `GET /api/tours` skickade med e-post och riktiga namn. `GET /api/tours/:id` skickade med mätpunkterna. `GET /api/tours/latest` hade ingen användare kvar.

Den som har tillgång till webbadressen kan se vilka turer en användare har gjort, med anteckningar och bilder. Det hindrar inte lanseringen av v1.0, eftersom vi har valt att Utpost ska vara öppet. Många andra webbplatser och communities är låsta, men vi vill att besökare ska kunna se appen i användning och inspireras innan de skapar ett konto. Vår tanke är att när de väl har fått en känsla för vad Utpost erbjuder, blir de också mer benägna att registrera sig. Dessutom består all data i stagingmiljön av påhittad information.

Registreringen säger att turer och guider är öppna och att mätpunkter kräver ett konto (`client/src/components/AuthCard.vue`). Tursidan hämtar sin data via GraphQL, se [api-stil.md](decisions/api-stil.md#uppdatering-14-december-2026).

### Opublicerade guider går att öppna

Det här är skuld 13 ([issue 14](https://github.com/Jesper-beep/utpost-vue/issues/14)). Bara `listPopularGuideRows` filtrerar på `published` (`api/src/services/guides.ts`). Guidelistan, sökningen och `/:slug` i REST och GraphQL returnerar även utkast.

Den som gissar adressen till ett utkast kan läsa det. Det stoppar inte `v1.0`, eftersom utkasten i stagingmiljön är påhittade (var nionde guide i testdatan är opublicerad) och ingen riktig text läcker.

Nästa steg är att lägga filtret i servicen, så att REST och GraphQL får samma regel. Redaktörer ska fortfarande kunna se utkast.

### Du blir utloggad när du laddar om sidan

Token ligger bara i minnet (`client/src/lib/token.ts`). Det skyddar mot stöld från `localStorage`.

Användaren behöver logga in på nytt varje gång sidan laddas om. Det hindrar inte lanseringen av v1.0, eftersom inloggningen fungerar som den ska och den här lösningen dessutom skyddar token.

Nästa steg är en refresh-token i en `httpOnly`-cookie (en cookie som JavaScript på sidan inte kan läsa). Då måste vi också skydda API:et mot CSRF (när en annan webbplats får webbläsaren att skicka anrop i användarens namn), och både REST och GraphQL måste läsa token ur cookien.

### Inga loggar för misslyckade inloggningar och ingen kontospärr

API:et svarar med HTTP-statuskod 401 och 403 utan att logga något (`api/src/middleware/authentication.ts`, `api/src/middleware/authorization.ts`). Det enda skyddet mot att någon gissar lösenord är en gräns på 10 försök per 15 minuter och IP-adress (`api/src/middleware/rate-limit.ts`). API:et spärrar aldrig ett enskilt konto.

Vi ser inte om någon gissar lösenord. Det stoppar inte `v1.0`, eftersom gränsen gör gissningar långsamma och ett lösenord måste vara minst 16 tecken långt.

Nästa steg är att logga nekade anrop och räkna misslyckade försök per konto.

### Registreringen avslöjar vilka konton som finns

`POST /api/auth/signup` svarar med HTTP-statuskod 409 när e-postadressen eller användarnamnet redan finns (`api/src/routes/signup/index.ts`).

Det innebär att vem som helst kan ta reda på vilka konton som finns. Det hindrar inte lanseringen av v1.0, eftersom hastighetsbegränsningen gör det tidskrävande att undersöka detta. Dessutom hjälper svaret befintliga användare att hitta rätt till inloggningen.

## Testdata och drift

### Stagingmiljön saknar volym och backup

Databaserna och mappen `/data/uploads` saknar volym (lagring som överlever en omstart) i stagingmiljön (`infra/azure/staging.yaml`), och appen skalar ner till noll. Allt försvinner när appen startar igen, och databaserna fylls med testdata på nytt.

Allt en besökare skapar, som konton och turer, försvinner när appen har skalat ner till noll. Det stoppar inte `v1.0`, eftersom stagingmiljön inte är på riktigt. Den finns för att testa och se hur Utpost ser ut, så den behöver ingen lagring som överlever en omstart.

Nästa steg i produktion är hanterade databaser med backup, se [hosting.md](decisions/hosting.md#staging-och-produktion-är-inte-samma-sak).

### Lösenordet för testkontona är en vanlig miljövariabel

Pipelinen sätter `SEED_PASSWORD` som en miljövariabel på `api` med hjälp av `--set-env-vars` i `.github/workflows/ci.yml`. Det innebär att alla testkonton i stagingmiljön får samma lösenord. Den som har läsbehörighet till appen i Azure-portalen kan dessutom se lösenordet.

Risken är begränsad till personer som redan har läsbehörighet i Azure, och eftersom all data i stagingmiljön är påhittad hindrar detta inte lanseringen av `v1.0`.

Nästa steg är att lagra lösenordet som en hemlighet i Azure och hämta det via `secretRef`, på samma sätt som `JWT_SECRET` hanteras i `infra/azure/staging.yaml`.

### Migreringarna körs vid uppstart och API:et stängs inte av kontrollerat

API:et kör `prepareDatabase()` innan det börjar ta emot anrop (`api/src/server.ts`, `api/src/db/prepare.ts`). Startar flera instanser samtidigt kan dom köra migreringarna parallellt. API:et hanterar inte heller `SIGTERM` (signalen som ber processen att stänga av), så pågående anrop och uppladdningar avbryts när containern ersätts.

Den som försöker ladda upp en bild medan en driftsättning pågår får ett fel. Det hindrar inte lanseringen av `v1.0`, eftersom stagingmiljön bara kör en instans (`maxReplicas: 1` i `infra/azure/staging.yaml`). Migreringarna riskerar därför inte att köras parallellt.

Nästa steg är att flytta migreringarna till ett eget steg före driftsättningen och att stänga av API:et kontrollerat.

### Bilderna ligger på API:ets disk

API:et sparar varianterna av varje bild i `config.uploadDir` (`api/src/services/photos.ts`). Bildbehandlingen tar ungefär 19 sekunder per bild i Azure, och API:et väntar på svaret.

Uppladdningen fungerar, men den är långsam och bilderna försvinner när appen startas om. Det hindrar inte lanseringen av `v1.0`. En lösning med permanent lagring hade krävt Blob Storage och Event Grid, vilket bedömdes vara för omfattande för M7. Se [serverless.md](decisions/serverless.md).

### Mätpunkterna i MongoDB raderas inte med turen

Det här hör till skuld 23. När en tur raderas tar Postgres bort turens rader i `tour_logs` och turens bilder, tack vare främmande nycklar (`api/drizzle/0000_init.sql`). Mätpunkterna ligger nu i MongoDB, men ingen kod raderar turens dokument där (`api/src/services/tours.ts`). Dokumentet pekar då på en tur som inte finns och tar bara plats.

Användaren märker inget, och i stagingmiljön töms databasen när appen startar om. Därför stoppar det inte `v1.0`.

## API och konfiguration

### Hela felet loggas inte vid HTTP-statuskod 500

Felhanteraren loggar bara metod, adress och felmeddelande (`api/src/middleware/error-handler.ts`). Vi ser inte var i koden felet uppstod.

Det är bara vi som märker problemet när vi felsöker. Användaren får samma svar oavsett, så det hindrar inte lanseringen av `v1.0`.

Nästa steg är att logga hela felet med `console.error` och eventuellt gå över till Pino (ett loggningsbibliotek) längre fram.

### `PORT` och `CMS_CACHE_SECONDS` valideras inte

`config/env.ts` gör om värdena till tal med `Number(...)` utan att kontrollera dem. Ett ogiltigt värde blir `NaN`, och då hämtar API:et innehållet från Contentful vid varje anrop i stället för att använda cachen (`api/src/cms/contentful.js`).

Felet uppstår bara om någon anger ett ogiltigt värde. Det hindrar inte lanseringen av `v1.0`, eftersom det är vi själva som anger värdena i konfigurationen.

### API:et hämtar högst 100 poster från Contentful

`fetchEntries` har `limit=100` och hämtar aldrig nästa sida (`api/src/cms/contentful.js`). Notiser eller guider utöver dom första 100 kommer inte med.

Det märks först när CMS:et har fler än 100 notiser eller guider, och det stoppar inte `v1.0`.

### `previewNotices` kastar ett fel utan CMS-nycklar

När API:et saknar nycklar till CMS:et returnerar hämtningen av publicerade notiser en tom lista. Men `previewNotices` kastar ett fel i stället (`api/src/cms/contentful.js`).

Det gäller bara förhandsgranskningen, som kräver rollen `editor`. Besökare märker inget, så det stoppar inte `v1.0`.

### Två beslut väntar

- `db:push` ändrar databasen utan att skapa en migrering, vilket gör att migreringarna inte går att köra efteråt. Vi har ännu inte bestämt om vi ska behålla kommandot.
- `api/src/cms/contentful.js` är den enda filen i `api/src` som fortfarande använder JavaScript. Svaren från Contentful valideras inte heller med Zod.

Inget av detta påverkar användarna, så det hindrar inte lanseringen av `v1.0`.

## Klienten

### Fel visas inte överallt

Det här är skuld 14 ([issue 15](https://github.com/Jesper-beep/utpost-vue/issues/15)). Startsidan, profilsidan, sidan för en tur och formulären för inloggning och registrering visar fel. Guidelistan och guidesidan hämtar data med `bigFetch`, som bara loggar felet och returnerar en tom lista (`client/src/utils/bigFetch.ts`), så besökaren ser ingenting. `TourList.vue` visar inte felet som urql returnerar i `error`.

Besökaren ser en tom sida när något går fel. Det stoppar inte `v1.0`, eftersom sidorna fungerar när API:et svarar.

Den 1 december bestämde vi att alla läsningar ska gå via GraphQL och urql. Med urql får klienten ett `error` som den kan visa. Planen finns i [api-stil.md](decisions/api-stil.md). Vi har inte tagit bort `bigFetch` än.

### Profilsidan hämtar 200 turer

Det här är skuld 15 ([issue 16](https://github.com/Jesper-beep/utpost-vue/issues/16)). `ProfileArticle.vue` frågar efter `tours(limit: 200)` och filtrerar fram användarens turer i webbläsaren. GraphQL-fältet `tours` kan inte filtrera per användare (`api/src/graphql/schema.ts`).

Turer utanför dom 200 senaste syns inte på profilsidan. Det stoppar inte `v1.0`, eftersom testdatan har 200 turer och alla syns.

### `RichText.vue` filtrerar inte länkar

Komponenten sätter `href` på länken utan att kontrollera den (`client/src/components/RichText.vue`). API:et släpper bara igenom `http`, `https` och relativa länkar (`api/src/cms/contentful.js`), och CSP:n har `script-src 'self'`.

Länkarna hämtas enbart från Contentful via API:et, som redan filtrerar dem. Det märks därför inget i dag, men komponenten validerar inte länkarna på egen hand. Det hindrar inte lanseringen av `v1.0`.

### Stängda notiser kommer tillbaka och NoticeBar saknar tester

`NoticeBar.vue` sparar stängda notiser i minnet, så dom visas igen när sidan laddas om. Det finns inget test för komponenten i `client/tests/`.

Besökaren får se en notis som hen redan har stängt igen efter att sidan laddats om. Det hindrar inte lanseringen av `v1.0`, eftersom notiserna bara är informativa och inget annat i appen påverkas.

### Turer och guider som saknas ger HTTP-statuskod 200

nginx skickar `index.html` för alla adresser som inte är en fil (`client/nginx/default.conf.template`), så adresser som `/guider/vagen-till-mordor` och `/turer/9999` får HTTP-statuskod 200. Först när Vue har hämtat data från API:et visas "Turen finns inte" eller motsvarande. Vi mätte det mot stagingmiljön, se [rendering.md](decisions/rendering.md#nulägesbild).

Sökmotorer och övervakning ser en sida som fungerar, medan besökaren ser felmeddelandet. Det hindrar inte lanseringen av `v1.0`, eftersom appen går att nå, inloggningen fungerar, ingen data försvinner och ingen sårbarhet står öppen.

Nästa steg är adresserna `/404`, `/500` och `/503` med egna statuskoder i nginx, enligt [Genomförande](decisions/rendering.md#genomförande).

## Dokument som inte stämmer med koden

Några dokument beskriver koden som den var tidigare. Koden gäller.

- `security.md` och `backend.md` säger att GraphQL saknar gräns för frågedjup. Gränsen finns: `useDepthLimit({ maxDepth: 5 })` i `api/src/graphql/server.ts`
- `backend.md` säger att GraphQL-gränsen är tio anrop per 15 minuter. Den är 100 anrop per Query-fält och IP-adress, och tio gäller bara inloggning och registrering
- `security.md` beskriver scrypt och 128 MiB i flera avsnitt, men koden använder Argon2id med 19 MiB
- `backend.md` säger att klienten bara visar "ogiltig indata". Formulären för inloggning och registrering visar fel per fält
- `backend.md` listar `GET /api/tours`, `/latest` och `/:id` bland adresserna, men dom är borttagna

## Vad vi hade gjort med två veckor till

- Städat koden
- Loggning, till exempel med Pino, så att vi ser vad som gått fel
- Övervakning av hälsa, prestanda och tillgänglighet, med larm vid problem
- API-dokumentation, till exempel Swagger
- Behållit inloggningen
- En `me`-endpoint
- Utloggning
- E-postverifiering när man skapar konto
- Radera konto
- Byggt ut REST-API:et med fler endpoints (`PUT`, `PATCH`, `DELETE`, `POST`)
- Profilsidor, så att användare kan se varandras profiler
- Avatarbilder
- Bilder för guider, och fler bilder överlag
- Bildkarusell på tursidan
- Kopplat mätpunkterna till en karta eller graf (till exempel Google Maps), så att man ser hur användaren har gått
- Kommentarer på turer från andra användare
- Putsat designen
- Webbanalys av användarbeteende

## Lagat efter `M12`

Inget har lagats efter `M12` än.
