# Kunskapslogg

## Siktar på VG

Nej

## M0 Vecka 38 – Ramverket och arbetssättet

Kursmål: Fullstack 4

### Vad jag förstått

Fullstack 4: Under veckan har jag kikat närmare på skillnaderna mellan Vue och React. För att testa det i praktiken fick vi konvertera en enklare React-app till Vue i ett eget repo. Dessutom har jag gått igenom olika vanliga Git-workflows, som GitHub Flow, Gitflow och Trunk-based.

### Var det syns i mitt arbete

Fullstack 4: Sektionen Branchstrategi i docs/README.md/

### Kvar att förstå

Många Vue grunder och hur man bakar in typescript. Jag behöver öva upp färdigheter att faktiskt kunna manövrera Vue effektivt i ett projekt.

## M1 Vecka 39 - Grön pipeline och nytt skal

Kursmål: Fullstack 5, Cloud 3 och Cloud 10

### Vad jag förstått

En pipeline ska säga ja eller nej, den ska inte laga något. Därför använder CI npm ci från package-lock.json och aldrig --fix eller --write, annars "fixar" CI kod som ingen checkar in och nästa körning blir röd igen. Lint, format, test och bygge körs på varje PR och varje push till main. Ett ruleset på main kräver PR, en godkännare och gröna status checks, och namnet på checken måste vara exakt jobbets name. En pipeline som aldrig kan bli röd är värdelös, så vi provade att en felaktig build faktiskt stoppades. Vi har också portat vyer från React till Vue. En vy per PR gör att varje del kan granskas och mergas när pipelinen är grön.

### Var det syns i mitt arbete

Vi lade in pipelinen med CI och linter ("Add ci + linter"), rättade lintfel ("Fix linter issues + quick fix for dangerouslysethtml") och rättade att pipelinen släppte igenom ett felaktigt bygge ("fixed issue where ci-pipeline allowed faulty build"). Linter och formateringsverktyg är Biome. Vi la också till stavningskontroll, markdownlint och en pre-commit-hook med Husky. Vue-klienten kom in som ett workspace med Vue Router, och vi portade vyerna för guider och turer ("fixade så att guider renderas", "added tours and router", "Konverterade TourDetail från react till Vue"). Flödet står i docs/pipeline.md.

### Kvar att förstå

xxxxxxxx

## M2 Vecka 40 - Typad och testad

Kursmål: Fullstack 3 och 12, Cloud 5, 6 och 13

### Vad jag förstått

Typerna ska beskriva verkligheten, inte hur vi önskar att API:et såg ut. Därför heter fälten som i svaret, och vi kontrollerar i databasschemat vilka fält som kan vara null. any och ! tystar kompilatorn men ljuger för den. Ett test är meningsfullt om det blir rött när en riktig bugg kommer tillbaka, så ett regressionstest ska skrivas och checkas in före fixen. Git-historiken visar ordningen och bevisar att testet kan bli rött. Vi har också förstått att typkontrollen måste ligga som ett steg i pipelinen, annars stoppar den ingenting. En teststrategi ska kunna försvaras muntligt, med en karta över vad som testas på vilken nivå och vad vi medvetet inte testar.

### Var det syns i mitt arbete

Vår commit "testet för skuld nr 10 i debt.md" kom före commiten "Fixen för skuld 10 i debt.md", så ordningen test först och sedan fix syns i historiken. Kontraktet ligger i ett delat workspace med en typecheck och en Pinia-store för inloggning ("Add shared workspace, tsconfigs, typecheck script and Pinia store"). Vi lade också till enhetstester för distanceKm, routertester och GuideViewDetail för guidernas detaljsida. Teststrategin står i docs/testing.md och skulden i docs/debt.md.

### Kvar att förstå

xxxxxxxx

## M3 Vecka 41 - Data på rätt plats

Kursmål: Fullstack 1, 10 och 19, Cloud 4 och 7

### Vad jag förstått

Ett databasval ska bygga på egna mätningar och riktiga alternativ, inte på att något är snabbare. Vi mätte att /api/tours-svaret är 278 kB, att tour_logs har 5857 rader och att största turen har 39 punkter. Mätningarna visade att problemet var 201 frågor och saknade index på tour_id, och att båda går att lösa i Postgres. Därför beslutade vi att turerna stannar i Postgres, med MongoDB som plan om uppgiften kräver det. En dokumentmodell bäddar in det som alltid läses ihop och refererar det som syns på många ställen, till exempel användare och guider. En flytt kräver en migrering, och att två databaser hålls lika under tiden. Vi har också förstått att allt i compose pratar via tjänstnamn, så DATABASE_URL säger postgres:5432 i compose men localhost:5433 lokalt. Containrarna hittar varandra via nätverket, och api väntar på att databaserna är friska.

### Var det syns i mitt arbete

Vårt arbete med M3 syns i commits som "Add MongoDB to project" och "Add Docker setup. Now everything can run in Docker!", och i docs/decisions/databas.md, compose.yaml samt api/Dockerfile och client/Dockerfile.

### Kvar att förstå

xxxxxxxx

## M4 Vecka 42 - GraphQL-API v1

Kursmål: Fullstack 2, 11 och 19, Cloud 3, 4 och 10

### Vad jag förstått

Schemat är kontraktet mot klienten och ska ha de namn klienten vill ha, inte kolumnerna i Postgres. Det som inte står i schemat går inte att fråga efter, så password_hash skyddas genom att fältet aldrig läggs till. Ett utropstecken lovar att fältet aldrig är null, och ett löfte som inte hålls gör att hela svaret blir null. GraphQL svarar med 200 även vid fel, så klienten måste läsa errors i svaret. Vi mätte startsidan före beslutet. GraphQL sparar anrop, från 4 till 1, men inte databasfrågor, och svaret blev bara cirka 16 procent mindre. GraphQL löser inte N+1, eftersom 50 turer gav 191 databasfrågor. Därför kompletterar GraphQL REST hos oss. Läsningar med flera anrop går via GraphQL, medan inloggning, bilduppladdning och ändringar stannar i REST. Ett beslut ska motiveras med egna siffror, inte med att något är modernare.

### Var det syns i mitt arbete

Vår commit "Added graphQl to the repo" lade GraphQL i API:et, och startsidan hämtar sin data med en enda fråga ("Fetch Home view data with one GraphQL query"). Pipelinen bygger och publicerar avbildningarna ("Add Docker image build and publish to CI pipeline"), och API:ets port är inte längre publicerad ("Remove published port from API"). Beslutet och mätningarna står i docs/decisions/api-stil.md, och schemat finns i api/src/graphql/schema.js.

### Kvar att förstå

xxxxxxxx

## M5 Vecka 43 - Typad end-to-end

Kursmål: Fullstack 2, 11 och 12, Cloud 6 och 11

### Vad jag förstått

N+1 betyder en databasfråga per rad i en lista. Med DataLoader samlas alla anrop under samma varv och funktionen som hämtar alla rader samtidigt (batch function) körs en gång för hela listan. Funktionen måste returnera svaren i samma ordning och samma längd som nycklarna, annars får turerna tyst fel data. Loaders ska skapas per anrop i context, annars delas cachen mellan användare. Vi mätte tyngsta frågan före och efter: den gick från 190 till 5 databasfrågor. Vi har också förstått kedjan från schema till vy. Codegen skriver typerna ur schemat, så ett borttaget fält stoppar npm run typecheck i stället för att synas hos en användare. Klientens tester mockar useQuery och kan inte se N+1, så det behövs integrationstester mot API:et med riktiga databaser. Migreringen av turloggarna till MongoDB räknar själv efteråt att inget tappades, och går att köra om utan dubbletter.

### Var det syns i mitt arbete

Vårt arbete med M5 syns i commits som "Add loader + resolver. Measurements after work on M5", "Migrate tour logs to MongoDB" och "Add integration job to CI with Postgres and Mongo". Det syns också i README under Mätning före/efter (M5), i api/src/graphql/loaders.js och i client/codegen.ts.

### Kvar att förstå

xxxxxxxx

## M6 Vecka 44 - I molnet

Kursmål: Cloud 1, 7 och 10

### Vad jag förstått

Cloud 1: Allt som skiljer en miljö från en annan ska läsas när containern startar, inte när avbildningen byggs. Då kan samma avbildning köras både i compose och i Azure. Det enda som bakas in är GIT_SHA, eftersom den beskriver avbildningen och inte miljön. En hemlighet som en gång har checkats in är bränd, eftersom Git glömmer ingenting. Därför räcker det inte att flytta JWT_SECRET till miljön, den måste också bytas ut. Staging körs i Azure Container Apps som en app med fyra containrar som delar localhost, och den skalar till noll mellan passen. Priset är kallstart och en tom databas som seedas om vid start. Deploy i pipelinen bygger ingenting, den byter bara till avbildningen som redan byggts och väntar tills /api/health svarar med rätt sha. Inloggningen mot Azure sker med OIDC, så inga lösenord ligger i GitHub.

### Var det syns i mitt arbete

Cloud 1: Vårt arbete med M6 syns i commits som "Steg 2 - Hemligheten ur koden och roterad", "Steg 3 - web/ bort" och "Steg 4 och 5 - Staging i Azure och jobbet Deploy". Det syns också i README under Konfiguration och hemligheter (M6) och I molnet (M6), i docs/decisions/hosting.md och i infra/azure/.

### Kvar att förstå

xxxxxxxx

## M7 Vecka 45 - Ut ur request-tråden

Kursmål: Cloud 2 och Cloud 12

### Vad jag förstått

Cloud 2: Node kör vår kod i en enda tråd, så när API:et skalade om bilder blev även /api/health långsam. Det var tråden som var upptagen, inte health. När bildarbetet flyttade till en Azure Function väntar API:et bara på nätet, och under tiden svarar tråden alla andra anrop. Uppladdningen blev inte snabbare i sig. Det som blev bättre är allt annat, och mätningen visar det: längsta svarstiden för health gick från 1215 ms till 25 ms. Serverless gör det elastiskt, inte snabbare. Funktionen stängs av när ingen använder den, och första anropet efter en paus är en kallstart. Den mätte vi mot Azure och såg ingen skillnad mot en varm instans, så den duger. Vi har också förstått vad som låser oss till Azure: bara filen som tar emot anropet, host.json, skriptet som skapar funktionen och jobbet Deploy to Azure Functions. Själva bildbehandlingen i image.js går att köra var som helst. Serverless Framework valde vi bort eftersom tillägget för Azure inte längre underhålls.

### Var det syns i mitt arbete

Cloud 2: Våra commits Steg 1, 2, 3 och 5 i M7 lade bildfunktionen med sharp i functions/, fick API:et att anropa den, gav turens sida uppladdning och bilder och lade till jobbet Deploy. Vi testade också flödet från GitHub till Azure ("Testar flöde från Github till Azure"). Beslutet och mätningarna står i docs/decisions/serverless.md, där vi dokumenterade bildfunktionen och mätte kallstart och bildbehandling. UPLOAD_DIR lades till i staging.yaml.

### Kvar att förstå

xxxxxxxx

## M8 Vecka 46 - Säkrad

Kursmål: Fullstack 8, 14 och 19, Cloud 5 och Cloud 11

### Vad jag förstått

Fullstack 8: Ett skydd i klienten skyddar ingenting, eftersom den som anropar API:et med curl inte har någon klient. Därför sitter autentiseringen, ägarkontrollen och valideringen i API:et. 401 betyder att vi inte vet vem du är och 403 att vi vet det men att du saknar behörighet. Lösenord sparas som scrypt-hash med salt, token gäller en timme och ligger i minnet i klienten i stället för i localStorage. Ett säkerhetshål bevisas med ett test som är rött före rättningen, annars går det inte att visa att hålet fanns. Vi har gått igenom OWASP Top 10 risk för risk och sett att ett fynd inte alltid är ett hål, till exempel att fel lösenord och okänd e-post redan gav samma svar.

Cloud 5 och 11: Säkerhetsskanning i pipelinen är bara värd något om den kan bli röd. Jobbet Säkerhet kör npm audit, Trivy på koden och containeravbildningarna samt ZAP baseline. Undantag ska motiveras.

### Var det syns i mitt arbete

Fullstack 8: docs/security.md har hotbilden, autentiseringen, alla tio OWASP-riskerna med PR och testnamn, valideringen och kända brister. Våra commits Steg 1 till Steg 5 i M8 ligger bakom det, och testerna finns i api/src/routes/routes.test.js.

Cloud 5 och 11: Jobbet Säkerhet i .github/workflows/ci.yml, och skanningen beskrivs i security.md under Skanning i pipelinen.

### Kvar att förstå

xxxxxxxx

## M9 Vecka 47 - Innehållet ut ur databasen

Kursmål: Fullstack 9 och 18, Cloud 12

### Vad jag förstått

Fullstack 18: Ett headless CMS lagrar innehållet och lämnar ut det som data, och det är vår app som bestämmer hur det ser ut. Därför frågar klienten bara vårt GraphQL-API, och bara api/src/cms/contentful.js vet att det är Contentful. Byter vi CMS skriver vi om den filen och skripten i scripts/, inte klienten. Vi har också förstått skillnaden mellan innehåll, som redaktören ändrar, och data, som appen söker och sorterar på. Titel, region och svårighetsgrad stannar i Postgres, medan guidens text flyttar till Contentful som rich text i stället för HTML. Utkast och publicerat läses med varsin nyckel, och en webhook tömmer cachen så att en publicering syns direkt.

### Var det syns i mitt arbete

Fullstack 18: docs/decisions/cms.md beskriver innehållsmodellen, valet av Contentful mot Astro, Eleventy, WordPress, eget CMS och inget CMS, och vad som hade fått oss att byta. Migreringen av guiderna ligger i scripts/cms-migrate-guides.mjs och går att köra om utan dubbletter. Vår commit "Add Contentful CMS for notices and guide texts" lade grunden för notiserna.

### Kvar att förstå

xxxxxxxx
