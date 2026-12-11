---
title: "Kända brister"
description: "Brister i Utpost som vi känner till och medvetet har lämnat kvar, med plats i koden, följd och vad vi skulle göra härnäst."
created: "2026-12-11"
published_date: "-"
last_modified_date: "2026-12-11"
version: "1"
---

# Kända brister

Här samlar vi bristerna vi känner till, med plats i koden. Vi kontrollerade varje punkt mot koden den 11 december 2026. Skulderna från [debt.md](debt.md) står med sitt nummer, och dom andra bristerna har inget skuldnummer.

## Åtkomst och inloggning

### Alla kan läsa turer, bilder och mätpunkter

Det här är skuld 7 ([issue 8](https://github.com/Jesper-beep/utpost-vue/issues/8)). `GET /api/tours` kräver ingen inloggning (`api/src/routes/tours/index.ts`), och GraphQL-frågorna `tours` och `tour` gör det inte heller (`api/src/graphql/resolvers.ts`). Vem som helst kan dessutom hämta bildfilerna från `/uploads` (`api/src/app.ts`).

Nästa steg är att kräva inloggning för turer och mätpunkter, och att bestämma om bilderna ska ligga bakom en kontroll av ägaren.

### Opublicerade guider går att öppna

Det här är skuld 13 ([issue 14](https://github.com/Jesper-beep/utpost-vue/issues/14)). Bara `listPopularGuideRows` filtrerar på `published` (`api/src/services/guides.ts`). Guidelistan, sökningen och `/:slug` i REST och GraphQL returnerar även utkast.

Nästa steg är att lägga filtret i servicen, så att REST och GraphQL får samma regel. Redaktörer ska fortfarande kunna se utkast.

### Du blir utloggad när du laddar om sidan

Token ligger bara i minnet (`client/src/lib/token.ts`). Det skyddar mot stöld från `localStorage`, men användaren måste logga in igen varje gång sidan laddas om.

Nästa steg är en refresh-token i en `httpOnly`-cookie (en cookie som JavaScript på sidan inte kan läsa). Då måste vi också skydda API:et mot CSRF (när en annan webbplats får webbläsaren att skicka anrop i användarens namn), och både REST och GraphQL måste läsa token ur cookien.

### Inga loggar för misslyckade inloggningar och ingen kontospärr

API:et svarar med HTTP-statuskod 401 och 403 utan att logga något (`api/src/middleware/authentication.ts`, `api/src/middleware/authorization.ts`). Det enda skyddet mot att någon gissar lösenord är en gräns på 10 försök per 15 minuter och IP-adress (`api/src/middleware/rate-limit.ts`). API:et spärrar aldrig ett enskilt konto.

Nästa steg är att logga nekade anrop och räkna misslyckade försök per konto.

### Registreringen avslöjar vilka konton som finns

`POST /api/auth/signup` svarar med HTTP-statuskod 409 när e-postadressen eller användarnamnet redan finns (`api/src/routes/signup/index.ts`). Vem som helst kan därför ta reda på vilka konton som finns, men hastighetsbegränsningen gör det långsamt.

## Testdata och drift

### Testkonton har ett känt lösenord i stagingmiljön

Kontona i testdata, till exempel `redaktor@utpost.se`, har lösenordet `hemligt123` (`api/src/db/seed.ts`). Stagingmiljön sätter `SEED_ON_START` till 1 och är åtkomlig från internet (`infra/azure/staging.yaml`), så vem som helst kan logga in som redaktör. Datan är påhittad, men redaktören får ändra guider.

Nästa steg är att slumpa fram ett lösenord vid start och skriva ut det i loggen.

### Stagingmiljön saknar volym och backup

Databaserna och mappen `/data/uploads` saknar volym (lagring som överlever en omstart) i stagingmiljön (`infra/azure/staging.yaml`), och appen skalar ner till noll. Allt försvinner när appen startar igen, och databaserna fylls med testdata på nytt. I produktion behöver vi hanterade databaser med backup, se [hosting.md](decisions/hosting.md#staging-och-produktion-är-inte-samma-sak).

### Migreringarna körs vid uppstart och API:et stängs inte av kontrollerat

API:et kör `prepareDatabase()` innan det börjar ta emot anrop (`api/src/server.ts`, `api/src/db/prepare.ts`). Startar flera instanser samtidigt kan dom köra migreringarna parallellt. API:et hanterar inte heller `SIGTERM` (signalen som ber processen att stänga av), så pågående anrop och uppladdningar avbryts när containern ersätts.

Nästa steg är att flytta migreringarna till ett eget steg före driftsättningen och att stänga av API:et kontrollerat.

### Bilderna ligger på API:ets disk

API:et sparar varianterna av varje bild i `config.uploadDir` (`api/src/services/photos.ts`). Bildbehandlingen tar ungefär 19 sekunder per bild i Azure, och API:et väntar på svaret. Permanent lagring hade krävt Blob Storage och Event Grid, och det blev för mycket för M7, se [serverless.md](decisions/serverless.md).

### Mätpunkterna i MongoDB raderas inte med turen

Det här hör till skuld 23. När en tur raderas tar Postgres bort turens rader i `tour_logs` och turens bilder, tack vare främmande nycklar (`api/drizzle/0000_init.sql`). Mätpunkterna ligger nu i MongoDB, men ingen kod raderar turens dokument där (`api/src/services/tours.ts`). Dokumentet pekar då på en tur som inte finns och tar bara plats.

## API och konfiguration

### Hela felet loggas inte vid HTTP-statuskod 500

Felhanteraren loggar bara metod, adress och felmeddelande (`api/src/middleware/error-handler.ts`). Vi ser inte var i koden felet uppstod. Nästa steg är att logga hela felet med `console.error` och kanske senare med Pino (ett bibliotek för loggning).

### `PORT` och `CMS_CACHE_SECONDS` valideras inte

`config/env.ts` gör om värdena till tal med `Number(...)` utan att kontrollera dem. Ett ogiltigt värde blir `NaN`, och då hämtar API:et innehållet från Contentful vid varje anrop i stället för att använda cachen (`api/src/cms/contentful.js`).

### API:et hämtar högst 100 poster från Contentful

`fetchEntries` har `limit=100` och hämtar aldrig nästa sida (`api/src/cms/contentful.js`). Notiser eller guider utöver dom första 100 kommer inte med.

### `previewNotices` kastar ett fel utan CMS-nycklar

När API:et saknar nycklar till CMS:et returnerar hämtningen av publicerade notiser en tom lista. Men `previewNotices` kastar ett fel i stället (`api/src/cms/contentful.js`).

### Två beslut väntar

- `db:push` ändrar databasen utan en migrering, och efteråt går inte migreringarna att köra. Vi har inte bestämt om vi ska behålla det
- `api/src/cms/contentful.js` är den enda filen i `api/src` som fortfarande är JavaScript, och svaren från Contentful valideras inte med Zod

## Klienten

### Fel visas inte överallt

Det här är skuld 14 ([issue 15](https://github.com/Jesper-beep/utpost-vue/issues/15)). Startsidan, profilsidan och formulären för inloggning och registrering visar fel. Guide- och tursidorna hämtar data med `bigFetch`, som bara loggar felet och returnerar en tom lista (`client/src/utils/bigFetch.ts`), så besökaren ser ingenting. `TourList.vue` visar inte felet som urql returnerar i `error`.

Den 1 december bestämde vi att alla läsningar ska gå via GraphQL och urql. Med urql får klienten ett `error` som den kan visa. Planen finns i [api-stil.md](decisions/api-stil.md). Vi har inte tagit bort `bigFetch` än.

### Profilsidan hämtar 200 turer

Det här är skuld 15 ([issue 16](https://github.com/Jesper-beep/utpost-vue/issues/16)). `ProfileArticle.vue` frågar efter `tours(limit: 200)` och filtrerar fram användarens turer i webbläsaren. GraphQL-fältet `tours` kan inte filtrera per användare (`api/src/graphql/schema.ts`).

### `RichText.vue` filtrerar inte länkar

Komponenten sätter `href` på länken utan att kontrollera den (`client/src/components/RichText.vue`). API:et släpper bara igenom `http`, `https` och relativa länkar (`api/src/cms/contentful.js`), och CSP:n har `script-src 'self'`. Länkarna kommer bara från Contentful via API:et, och API:et filtrerar dem. Men komponenten skyddar sig inte själv.

### Stängda notiser kommer tillbaka och NoticeBar saknar tester

`NoticeBar.vue` sparar stängda notiser i minnet, så dom visas igen när sidan laddas om. Det finns inget test för komponenten i `client/tests/`.

## Dokument som inte stämmer med koden

Några dokument beskriver koden som den var tidigare. Koden gäller.

- `security.md` och `backend.md` säger att GraphQL saknar gräns för frågedjup. Gränsen finns: `useDepthLimit({ maxDepth: 5 })` i `api/src/graphql/server.ts`
- `backend.md` säger att GraphQL-gränsen är tio anrop per 15 minuter. Den är 100 anrop per Query-fält och IP-adress, och tio gäller bara inloggning och registrering
- `security.md` beskriver scrypt och 128 MiB i flera avsnitt, men koden använder Argon2id med 19 MiB
- `backend.md` säger att klienten bara visar "ogiltig indata". Formulären för inloggning och registrering visar fel per fält
