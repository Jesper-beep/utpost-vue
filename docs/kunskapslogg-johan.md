---
title: "Kunskapslogg"
description: "Kunskapslogg för kurserna Cloud, CI/CD och arbetsmetodik samt Avancerad fullstackutveckling."
created: "2026-12-09"
published_date: "2026-12-16"
last_modified_date: "2026-12-16"
version: "1"
---

## Arbetet vecka för vecka

### Vecka 38 - Ramverket och arbetssättet

#### Vad jag förstått

I vårt arbete med Vue-komponenter fokuserade vi på Composition API och dess metoder inuti script setup. Vi använde ref() för att skapa reaktiva värden som automatiskt uppdaterar sidan vid ändringar, samt computed för att bygga logik. För att hantera livscykeln använde vi onMounted, vilket gör att koden körs en gång direkt efter att komponenten renderats hos klienten.

Vi arbetade också med grundläggande komponentstruktur där props används för att skicka data från förälder till barnkomponent. För att rendera listor använde vi v-for för att mappa ut element från en array, där vi lade till key-attribut på varje element så att Vue kan hålla koll på identiteten i listan. Vue Router används för att koppla specifika URL-adresser till komponenter, vilket möjliggör klientbaserad navigering mellan olika sidor i applikationen.

Dessutom undersökte vi hur SQL-injektioner möjliggör för angripare att extrahera känslig data genom att manipulera inputfält på en webbplats för att köra skadliga SQL-frågor. Vi tittade även på XSS, där målet är att manipulera kod på sidan så att skadlig JavaScript körs i andra besökares webbläsare. Genom att förstå dessa tekniker kan vi bättre skydda applikationens data och användarnas säkerhet.

#### Var det syns i mitt arbete

- `docs/debt.md`, där skuld 1 (sökningen byggs ihop med text direkt från sökrutan) och skuld 8 (guidetext visas som HTML utan kontroll) dokumenterades i M0, commit 4ef828f
- Vue-begreppen kommer från labben, där guidevyn gjordes i ett separat projekt utanför teamrepot, och syns därför inte i teamrepots commits den veckan

#### Kvar att förstå

Jag begriper det mesta från veckan ganska bra, men jag behöver lägga ner mer tid på computed-funktionen. Eftersom jag inte hittar någon direkt koppling mellan den och React har jag svårt att greppa det nya konceptet.

#### Siktar på VG

Nej.

### Vecka 39 - Routing, state och CI

#### Vad jag förstått

Den här veckan lade vi till en Pinia-store i projektet för att centralisera tillståndet (state) som delas mellan flera komponenter. Genom att samla information som användarens inloggningsstatus på ett gemensamt ställe, i stället för att låta varje komponent hantera sitt eget tillstånd, skapar vi en mer sammanhängande och lättskött struktur i applikationen.

Vi arbetade också med CI (continuous integration) som en del av CI/CD-metodiken för att skapa automatiska kontroller av koden innan den mergas med kodbasen. Genom att använda workflows i GitHub Actions ger vi specifika instruktioner till CI, där jobben förklaras stegvis för den automatiska kontrollen. Detta ser till att koden valideras korrekt i varje steg av utvecklingsprocessen.

CI-flödet byggdes och lade grunden för att automatisera flera typer av kontroller: kodkontroll, kodformatering, typkontroll, tester och byggen. Vi kör dem på Ubuntu, macOS och Windows för att synliggöra skillnader mellan systemen, som hantering av radslut och sökvägar, så att plattformsspecifika problem upptäcks tidigt.

Vi använder npm ci i stället för npm i. Det installerar exakt de versioner som står i package-lock.json och raderar node_modules först, så att inga gamla beroenden påverkar bygget. Vi införde även grenskydd på main-branchen i GitHub, så att ingen kod kan mergas utan att ha passerat kontrollerna.

#### Var det syns i mitt arbete

- CI-flödet med linter kom in i PR #27, och i PR #29 rättade vi pipelinen så att den faktiskt stoppade felaktig kod
- Stavningskontroll, markdownlint och Husky före commit kom i PR #32, och PR #33 fick hooken att köras
- Pipelinen körs på Ubuntu, macOS och Windows, och PR #36 och #38 gjorde Windows-körningen möjlig, bland annat med rättade radslut
- Pinia-storen kom in i PR #41, och pipelinen dokumenterades i `docs/pipeline.md` (PR #39)
- Grenskydd och kravet på godkända pull requests är inställningar på GitHub och syns inte i teamrepots commits

#### Kvar att förstå

Känns inte som att det finns något som är direkt oklart denna vecka, det mesta är ganska grundläggande och relativt enkelt att ta in.

#### Siktar på VG

Nej.

### Vecka 40 - TypeScript och kvalitetssäkring

#### Vad jag förstått

Den här veckan införde vi TypeScript, vilket exponerade en hel del typfel i koden. I labbrepot såg vi hur TypeScript lyckades fånga upp fel utan att vi hunnit skriva några tester. För att typerna ska fungera konsekvent i både frontend och backend flyttade vi dem till en delad arbetsyta, shared. Genom att centralisera dem ser vi direkt när ändringar påverkar båda delarna, vilket gör projektet mer enhetligt.

Vidare i labben har jag lärt mig att ett test först blir ett bevis när jag faktiskt har sett det bli rött. Vi skrev testet för höjdmeterbuggen före själva fixen, vilket var nödvändigt för att säkerställa att testet faktiskt kunde fånga felet. Jag använder enhetstester för att pröva enskilda funktioner isolerat genom att mata in specifika värden och kontrollera att svaret blir korrekt enligt förväntan.

Därefter testade vi guidevyn med Testing Library, vilket tydliggjorde att vi testar vad användaren faktiskt ser och gör snarare än hur komponenten är byggd internt. För att slippa beroenden på det riktiga API:et och databasen ersatte vi anropen med en mock. Detta gjorde det möjligt att på ett kontrollerat sätt simulera olika scenarier, såsom fel som HTTP-statuskod 500, utan att påverka den faktiska infrastrukturen.

Dessutom konfigurerade vi Husky i projektet för att köra både test och typecheck före varje commit. Genom att låta dessa kontroller stoppa fel direkt på den egna datorn hindrar vi att buggar når pull requests. Vi kör samma kontroller i pipelinen, men syftet med lokala hooks är att snabba på utvecklingen genom att rätta fel direkt i stället för att vänta på svar från CI.

#### Var det syns i mitt arbete

- Typerna i `shared` kom in i PR #41, och komponenterna och `bigFetch` fick sina typer i PR #45
- Höjdmeterbuggen i labben (PR #44), där testet kom före fixen (commit 58aa698) och Husky fick köra test och typecheck före varje commit
- Enhetstesterna för `distanceKm` (PR #48) och regressionstestet för skuld 10 (PR #49, commit cc73d72 före fixen e7123f1)
- Knapptestet och teststrategin i `docs/testing.md` (PR #50)
- Komponenttesterna på guidevyn med Testing Library kommer från labben och syns inte i teamrepots commits

#### Kvar att förstå

Ingen kommentar på denna vecka, vi har diskuterat flitigt i gruppen och de känns som jag har koll på det mesta.

#### Siktar på VG

Nej.

### Vecka 41 - NoSQL och containrar

#### Vad jag förstått

Genom att arbeta med MongoDB lärde jag mig att skilja på inbäddning och referenser baserat på hur data används. Eftersom punkter och bilder nästan alltid läses tillsammans föreslog vi att bädda in dem i samma dokument, medan användare och guider refereras via id då de uppdateras på en plats men visas på flera ställen. Det visar att en dokumentdatabas passar bäst när data oftast läses som en sammanhängande helhet.

Vid analys av turlistan upptäckte vi N+1-problemet, där en initial fråga hämtade listan följt av ytterligare fyra frågor för varje enskild tur, vilket resulterade i upp till 201 databasfrågor. När vi testade med ett index på tour_id blev varje fråga ungefär fyra gånger snabbare, men eftersom antalet frågor förblev oförändrat löste indexet endast en del av prestandaproblemet.

För att Utpost ska köras identiskt på alla datorer containeriserade vi både API:et och klienten. I Dockerfilen placerade vi paketfilerna före koden för att installationen ska kunna återanvändas. Genom att använda Docker Compose startar tjänsterna tillsammans och kan kommunicera via sina namn, eftersom localhost i en container refererar till containern själv snarare än värdmaskinen.

Som ett första steg mot att stödja bilduppladdning testade vi sharp i API:et som en POC, där en inloggad användare kunde ladda upp en bild. Genom att använda sharp kan vi ändra storlek och format på bilderna automatiskt. Detta gör att vi kan anpassa bilderna efter olika skärmstorlekar i stället för att alltid visa originalbilden, vilket ger en bättre användarupplevelse och mer kontroll över hur media visas i gränssnittet.

#### Var det syns i mitt arbete

- Docker-uppsättningen med Dockerfiler och Compose, tillsammans med MongoDB och nginx som alternativ för klienten, kom in i PR #55
- Beslutsdokumentet `docs/decisions/databas.md` med mätningarna av utrymme och index (PR #56)
- Bilduppladdningen med sharp, där bilderna görs om till AVIF i åtta storlekar (PR #57)

#### Kvar att förstå

MongoDB sparade cirka 16 procent utrymme jämfört med Postgres för 200 turer, 544 kB mot 648 kB. Eftersom MongoDB komprimerar data på disk som standard, vilket Postgres inte gör, är det oklart hur mycket av skillnaden som beror på datamodellen och hur mycket som beror på komprimeringen.

#### Siktar på VG

Nej.

### Vecka 42 - GraphQL

#### Vad jag förstått

Den här veckan införde vi GraphQL vid sidan av REST. Jag har förstått att en enda endpoint, /graphql, kan hantera många olika frågor och samla flera förfrågningar i ett enda anrop. På startsidan minskade detta antalet anrop från fyra till ett, även om databasen fortfarande utförde lika många frågor som tidigare. Jag noterade också att GraphQL returnerar statuskod 200 även när något går fel, vilket skiljer sig från REST-logiken.

I labben jobbade vi med att dela upp klientens byggprocess i två steg med separata FROM-instruktioner. Genom att låta det första steget bygga appen och det andra endast inkludera de färdiga filerna, blir den slutgiltiga avbildningen betydligt mindre. I vår nuvarande setup används nginx för att servera dessa filer, samtidigt som det sköter routingen av /api och /graphql vidare till API:et.

Jag har lärt mig hur pipelinen nu bygger våra Docker-avbildningar vid varje pull request, men publicerar dem först när koden når main. Genom att tagga avbildningarna med sha kan vi säkerställa att de alltid pekar på samma commit, medan latest-taggen flyttar sig automatiskt. Detta gör att vi kan se exakt vilken kod som finns i en specifik avbildning och bibehålla kontroll över versionerna.

#### Var det syns i mitt arbete

- PR #60, startsidan i Vue med en GraphQL-fråga, nginx som släpper igenom `/graphql` och mätningarna i `docs/decisions/api-stil.md`
- PR #58, pipelinen som bygger och publicerar Docker-avbildningarna med sha-tagg, beskriven i README under "Containeravbildningar i CI"
- README under "Client-avbildningen" (commit 2af1106), där klientens avbildning gick från 410 MB till 19,2 MB med multi-stage och nginx. Själva bygget kom redan i PR #55

#### Kvar att förstå

Jag förstår hur GraphQL samlar flera förfrågningar i ett enda anrop, vilket kan förenkla implementationen och minska mängden kod. Det jag har svårt att greppa är den tekniska grundanledningen för användningen. Eftersom databasen fortfarande utför lika många frågor som tidigare ligger vinsten främst i nätverket. Det känns därför mer som att omformulera N+1-problemet än att faktiskt lösa det på djupet.

#### Siktar på VG

Nej.

### Vecka 43 - GraphQL i klienten

#### Vad jag förstått

Den här veckan fokuserade vi på att lösa N+1-problemet med DataLoader. Jag har förstått att verktyget samlar ihop nycklar och skickar dem till en batchfunktion som hämtar all data i ett svep. Om samma ID efterfrågas flera gånger hämtas svaret direkt ur minnet i stället för att göra nya databasfrågor. Detta gav ett konkret resultat där turlistan gick från 51 databasfrågor ner till endast 2. Det besvarade också min fundering från vecka 42, där jag tyckte att GraphQL mest omformulerade N+1-problemet eftersom databasen fortfarande utförde lika många frågor. Det var först med DataLoader som problemet löstes på databassidan.

I klienten bytte vi ut egna fetch-anrop mot urql och useQuery för att hantera datahämtning mer effektivt. Genom att använda codegen genereras typer direkt från schemat, vilket gör att typechecken automatiskt stoppar frågor som refererar till icke-existerande fält. Vi har nu implementerat detta på både startsidan och turlistan så att datan hämtas korrekt och typsäkert genom hela flödet.

Vi flyttade också turloggarna till MongoDB så att Tour.logs nu hämtar datan därifrån. Varje turdokument i MongoDB pekar på turens id i Postgres, men eftersom databaserna inte kan kontrollera kopplingen mellan sig, kör vi npm run migrate:logs för att kopiera över loggarna igen efter en seed.

Eftersom klientens tester mockar useQuery körs inga resolvers och ingen databas svarar, vilket begränsar testens omfattning. Vi skrev därför integrationstester som går hela vägen mot riktiga Postgres- och MongoDB-databaser. Genom att koppla bort DataLoader såg vi testet bli rött med 51 databasfrågor mot gränsen 2, vilket bekräftade att dessa tester faktiskt kan fånga upp rätt fel.

#### Var det syns i mitt arbete

- PR #61, DataLoader och mätningarna i README under "Mätning före/efter (M5)", turloggarna i MongoDB med `migrate:logs`, och urql med genererade typer på startsidan och turlistan
- PR #61, integrationstesterna mot Postgres och MongoDB med regressionstestet för N+1, jobbet Integration i CI och `docs/testing.md`
- PR #62, `docs/pipeline.md` uppdaterad efter M5

#### Kvar att förstå

Den här veckan har inneburit ett tungt arbete med många nya koncept som jag fortfarande behöver fördjupa mig i. Vi har arbetat med seed och migrate:logs, samt försökt förstå hur GitHubs testmiljö skiljer sig från den lokala miljön vad gäller adresser och portar. Dessutom har jag brottats med skillnaderna mellan klientens mockade tester och integrationstester, vilket har gjort det svårt att helt hänga med i allt som gruppen har arbetat med.

#### Siktar på VG

Nej.

### Vecka 44 - Hosting och moln

#### Vad jag förstått

Den här veckan flyttade vi Utpost till Azure Container Apps, där fyra containrar körs som sidecars i samma app och kommunicerar via localhost. Genom att använda tjänsten kan appen skala till noll när den inte används för att spara kostnader, vilket dock innebär en kallstart på 32 sekunder. Eftersom databaserna är tomma vid varje kallstart fungerar lösningen bra i staging, men det skulle förstöra användardata i en produktionsmiljö.

Vi tog bort JWT-hemligheten från koden och flyttade den till en secret i Azure. Detta gör att samma avbildning kan köras både i compose och i molnet utan att exponera känslig data. Pipelinen deployar nu utan lösenord via OIDC, där Azure litar på en signerad token från GitHub som identifierar rätt repo och miljö.

Vid varje deploy via CI byts avbildningen i appen ut mot den nya avbildningen, som är taggad med commitens sha, vilket skapar en ny revision. Jobbet väntar aktivt tills /api/health visar rätt sha innan det fortsätter. Man kan backa genom att köra avbildningen från en tidigare commit, men det återställer endast koden eftersom databasen blir nyseedad och inte fungerar som en backup.

Jag har lärt mig hur begreppet inlåsning fungerar genom att titta på vår Azure-konfiguration. Eftersom koden och avbildningen i sig inte är medvetna om att de körs i Azure, är det endast vissa specifika filer och värden - som "API_UPSTREAM" och "databasadresserna" - som är plattformsspecifika. Det innebär att om vi skulle byta plattform är det bara dessa få komponenter som påverkas, vilket gör systemet mer portabelt.

#### Var det syns i mitt arbete

- PR #63, appen gjord molnfärdig med konfiguration utifrån, `sha` i `/api/health` och JWT-hemligheten ur koden, React-appen `web/` borttagen, och staging i Azure Container Apps (`infra/azure/`) med jobbet Deploy
- PR #64, justeringar av identitetsskriptet och deploy-jobbet
- PR #65 och #66, `docs/decisions/hosting.md`, `docs/pipeline.md` och README under "I molnet (M6)"

#### Kvar att förstå

Jag upplever Azure som komplicerat och svårt att greppa, mycket på grund av det ologiska gränssnittet där man ofta behöver klicka runt många gånger för att hitta specifika delar, som exempelvis secrets. Även OIDC var svårt att konfigurera eftersom nödvändiga variabler som klient-id, tenant-id, prenumerations-id och resursgrupper inte var samlade på ett logiskt ställe, vilket gjorde konfigurationsprocessen krånglig.

Eftersom endast en person i gruppen ägde resursgruppen i Azure, blev vi begränsade i hur vi kunde gå vidare med vissa tekniska steg. Det innebar att bara den personen kunde lägga in secrets och konfigurera OIDC mellan GitHub Actions och Azure, vilket ledde till perioder där vi fick vänta på hjälp. Detta berodde inte på bristande initiativ eller ägaren av resursgruppen utan på hur Azure-miljön och projektets behörigheter var upplagda.

#### Siktar på VG

Nej.

### Vecka 45 - Serverless

#### Vad jag förstått

Den här veckan fokuserade vi på att flytta bildbehandlingen till en Azure Function. Genom att använda en serverless-modell körs koden endast vid behov, vilket gör att vi bara betalar för den faktiska exekveringstiden. Jag lärde mig att funktionen stängs av helt mellan anropen, vilket betyder att det första anropet efter en paus innebär en kallstart. I våra mätningar såg vi dock ingen mätbar skillnad i prestanda mellan kalla och varma anrop.

Vidare lärde jag mig att Node.js körs på en enda tråd, vilket innebar att alla andra anrop fick vänta medan API:et bearbetade bilder. Under uppladdningar dröjde /api/health som längst 1215 ms, i median över fem körningar. Genom att flytta bildbehandlingen till en egen funktion sänkte vi motsvarande tid till 25 ms, mätt lokalt mot en ersättning för funktionen.

En annan sak jag lärde mig var hur API:et når funktionen på ett säkert sätt genom att kräva en nyckel i headern x-functions-key. Om nyckeln saknas svarar funktionen med 401. Själva bodyn består av data i form av bilden, utan instruktioner. Jag förstod också att medan adressen kan vara en vanlig variabel, måste nyckeln hanteras som en secret för att förhindra att den läcker.

#### Var det syns i mitt arbete

- PR #68 och #69, där bildfunktionen med `sharp`, API:ets anrop till funktionen, uppladdningen på turens sida, skriptet `skapa-funktion.sh` och deployjobbet i CI kom in
- PR #69, mätskriptet `mat-upload.mjs`, den lokala ersättningen `lokal-funktion.mjs` och `docs/decisions/serverless.md` med mätningarna av svarstid och kallstart

#### Kvar att förstå

En fundering vi fick under denna vecka var varför varma anrop inte uppvisade någon mätbar hastighetsfördel jämfört med kalla anrop i Azure. Av nio anrop mot funktionen var sju kalla och två varma, men tiden utanför själva bildbehandlingen låg på samma nivå. Eftersom bildbehandlingen tar cirka 19 sekunder per bild, är det oklart om kallstarten drunknar i den långa bearbetningstiden eller om vi helt enkelt har för få varma anrop för att dra en säker slutsats.

#### Siktar på VG

Nej.

### Vecka 46 - OWASP

#### Vad jag förstått

Den här veckan låg fokuset på OWASP, en öppen community som arbetar för säkrare programvara. Vi gick igenom OWASP Top 10 i relation till Utpost och dokumenterade våra fynd i docs/security.md. Jag förstod att validering av indata innebär att API:et kontrollerar allt som kommer in, så att injektionsattacker som försöker hämta otillåtna rader ur databasen stoppas. Därför införde vi Zod-scheman för valideringen och parametriserade frågor, så att indata aldrig tolkas som SQL.

En annan sak jag lärde mig var hur lösenord bör hanteras säkert. Genom hashning omvandlas lösenordet till ett hashvärde som inte går att vända tillbaka, vilket gör att vi endast behöver spara hashen i databasen. Vi hashar med scrypt och lägger till ett salt, en slumpad del som är unik för varje användare, så att två användare med identiska lösenord får olika hashvärden. API:et konfigurerades även så att hashen alltid tas bort ur svaren.

Vi konfigurerade även säkerhetsheaders i webbservern nginx för att stärka webbplatsens skydd. Genom att använda CSP kan vi definiera vilka källor som får ladda skript, bilder och stilmallar, vilket är ett viktigt försvar mot XSS-attacker och datainjektioner. Vi införde även nosniff för att förhindra att webbläsaren gissar filtyper på nedladdade resurser, vilket ytterligare säkrar hur resurserna hanteras.

Därefter arbetade vi med säkerhetsskanning i pipelinen och lade till jobbet Säkerhet i vår CI. Genom att använda Trivy skannar vi statiska filer, kodpaket och avbildningar efter sårbarheter, medan ZAP skannar den körande webbplatsen och tittar på svaren efter svagheter. Detta gör att vi kan upptäcka säkerhetsrisker automatiskt i pipelinen.

#### Var det syns i mitt arbete

- `docs/security.md`, där varje punkt i OWASP Top 10 är genomgången mot Utpost med fynd, rättning och test, även säkerhetsheaders som CSP och nosniff (första utkastet i commit 8a39d08, 17/11)
- PR #70 (mergad 17/11), där API:et fick krav på inloggning, indata validerades med Zod-scheman, SQL-frågorna parametriserades, lösenorden hashades med scrypt och salt och jobbet Säkerhet med `npm audit`, Trivy och ZAP lades till i CI
- PR #73 (19/11), där containeravbildningarna patchades mot de sårbarheter skanningen hittade

#### Kvar att förstå

En fundering vi fick under denna vecka var att inloggningen saknar gräns för antal försök och spärr av konton, vilket utgör en risk för systemets stabilitet. Eftersom varje försök kostar 128 MiB minne i scrypt och API:et i stagingmiljön har totalt 1 GiB minne kan ett fåtal samtidiga försök fylla hela minnet. Vi har valt att låta detta stå kvar som en känd brist.

#### Siktar på VG

Nej.

### Vecka 47 - Headless CMS

#### Vad jag förstått

Den här veckan låg fokuset på headless CMS, där innehåll lagras som strukturerade poster med specifika fält och levereras som ren data utan en egen webbplats. Vi använder Contentful för att låta redaktionen administrera texter för notiser och guider i ett dedikerat verktyg, medan vårt API hämtar innehållet och serverar det vidare till Utpost.

Därefter arbetade vi med cachen för att hantera Contentfuls begränsningar på gratisnivån, som tillåter 100 000 anrop i månaden. Genom att spara svaren från Contentful i API:et i en minut minskar vi antalet anrop, även om det innebär att nya publiceringar kan dröja upp till en minut innan de syns. För att lösa detta har API:et en webhook, en automatisk HTTP-begäran som Contentful kan skicka vid varje publicering, vilket gör att vi kan tömma cachen direkt.

Dessutom behövde vi hålla isär tre olika nycklar i Contentful för att säkra rätt åtkomstnivåer. Delivery-nyckeln används för att hämta publicerat innehåll, medan preview-nyckeln även inkluderar utkast. Management-token har rättigheter att skriva till Contentful men används endast av skript på en enskild utvecklares dator. Eftersom API:et enbart använder de två första nycklarna begränsar vi åtkomsten genom att isolera management-token från produktion.

Det löste större delen av min fundering från vecka 46. Inloggningen har nu en gräns på högst tio försök per IP-adress under 15 minuter. Dessutom har vi bytt ut scrypt mot Argon2id för att hasha lösenord, vilket sänker minnesanvändningen från 128 MiB till 19 MiB per försök. Ett enskilt konto kan fortfarande inte spärras.

#### Var det syns i mitt arbete

- PR #75 (24/11), där notiser och guidetexter hämtas från Contentful, rich text visas utan `v-html`, webhooken `POST /api/cms/webhook` med hemlig header och cache på en minut, skripten `cms:setup` och `cms:migrate-guides` och `infra/azure/cms-till-staging.sh` kom in
- PR #76 (24/11), `docs/decisions/cms.md` med beslutet, motiveringen och vad som hade fått oss att byta
- PR #77 (26/11), backenden omskriven med Drizzle och Zod, där lösenorden hashas med Argon2id i stället för scrypt
- PR #74 (20/11), Express 5 och hastighetsbegränsning på REST och GraphQL

#### Kvar att förstå

Vi har identifierat en risk kring hur cachen hanteras om CMS_CACHE_SECONDS får ett ogiltigt värde. Om värdet blir NaN räknas cachen aldrig som färsk, vilket innebär att API:et hämtar data direkt från Contentful vid varje anrop. Då räknas varje anrop mot taket på 100 000 anrop i månaden. Vi behöver därför lägga till en kontroll av värdet för att säkerställa att systemet inte överstiger gränserna vid felaktiga konfigurationer.

#### Siktar på VG

Nej.

### Vecka 48 - Rendering, prestanda och struktur

#### Vad jag förstått

Den här veckan fokuserade vi på renderingstekniker och hur de påverkar användarupplevelsen. CSR innebär att webbläsaren får JavaScript och bygger sidan själv, SSG att sidorna görs färdiga vid bygget och servern bara levererar filerna, och SSR att servern gör en sida för varje besök. Efter att ha gått igenom skillnaderna mellan CSR, SSR och SSG bestämde vi att använda SSG för guider eftersom sidorna kan färdigställas vid bygget. För turerna valde vi däremot CSR, då dessa kräver att användaren kan göra ändringar dynamiskt. SSG för guiderna är beslutat men ännu inte genomfört.

Dessutom lärde jag mig varför en saknad sida ändå kan få statuskod 200. I nuvarande setup kollar Nginx bara om en fil existerar, och om inte, skickas index.html i stället. Eftersom guiderna inte är egna filer får en påhittad sidadress samma svar som en riktig, vilket skapar en "soft 404". Med SSG skulle varje guide bli en unik fil, så att Nginx kan svara korrekt med en 404-kod.

Vi arbetade med Cache-Control och hur det styr vad webbläsaren sparar genom att använda olika strategier för varje svarstyp. Med no-cache sparas svaret men webbläsaren frågar servern först om det är aktuellt, medan no-store innebär att inget sparas alls och svaret hämtas varje gång, vilket även hindrar bakåtknappen från att visa sidan direkt. Vi tog därför bort no-store från HTML-sidorna och gav varje typ av svar egna specifika regler i stället.

Lighthouse användes i både labben och projektet för att testa prestanda, tillgänglighet, best practices och SEO. I pipelinen körde vi verktyget mot sju olika sidor, med tre mätningar per sida. Genom att mäta startsidan före och efter våra ändringar kunde vi se att prestandan förbättrades från 85 till 99.

Vi hade även förmånen att ha en erfaren person i gruppen med stor kunskap inom prestandaarbete, vilket gjorde arbetet både mer lärorikt och intressant. Genom hans expertis blev det betydligt lättare att förstå arbetet, och han visade många knep och tekniker för att både optimera sidans prestanda och säkra den med headers.

#### Var det syns i mitt arbete

- PR #78 (1/12), `docs/decisions/rendering.md` med beslutet om SSG för guider och CSR för turer, och mätningen av "soft 404" i "Nulägesbild"
- PR #78, `docs/performance.md` och Lighthouse CI-jobbet (eea0abf), där startsidan gick från 85 till 99 i Prestanda, samt cache-reglerna för HTML, `/assets/` och API:et (b737a62)
- PR #79 och #80 (1/12), felsökningssteget i röktestet för Azure Function och rättningen av 404 i bildfunktionen, där fotokonstanterna flyttades till en fil utan `zod`
- Labbens Lighthouse-skript och budget syns inte i teamrepots commits, bara som grunden för jobbet i PR #78

#### Kvar att förstå

Det som återstår att verifiera är om cache-reglerna och omdirigeringarna fungerar identiskt genom Azures ingress som de gör i den lokala miljön. Eftersom ingressen avslutar TLS och skickar vidare vanlig HTTP ser nginx http och sin egen port, vilket påverkar hur omdirigeringarna hanteras. Vi har hittills bara testat lokalt och behöver därför kontrollera att konfigurationen beter sig korrekt i stagingmiljön.

#### Siktar på VG

Nej.

### Vecka 49 - AI i flödet

#### Vad jag förstått

Den här veckan fokuserade vi på att integrera AI i pipelinen genom att lägga in en språkmodell som ett jobb för att granska diffen, alltså ändringarna i en PR. Modellen analyserar ändringarna och ger förslag på potentiella problem direkt i flödet. Eftersom modellen kan ha fel är jobbet konfigurerat att endast lämna kommentarer och aldrig blockera en merge, vilket gör att utvecklaren själv får bestämma om förslagen ska genomföras eller inte.

En viktig sak att komma ihåg är att modellen bara ser diffen och inte hela kodbasen, vilket kan leda till grova missförstånd av sammanhanget och falska positiva kommentarer. I labben bedömde vi varje förslag som träff (rätt och värt att åtgärda), miss (fel eller oviktigt) eller oavgjord. Oavgjord betyder att en människa måste avgöra, eftersom modellen saknade något den inte kunde se.

Något vi också behövde tänka på var kostnaden, eftersom varje granskning kostar högst cirka 0,41 USD per körning. Varje ny push till en PR ger dessutom en ny granskning, så det är viktigt att vi är medvetna om detta.

Dessutom undersökte vi i labben hur en modell genererar tester och konstaterade att den utan en specifikation skriver testerna direkt utifrån koden. Detta är ett problem eftersom koden i sig kan innehålla fel. Genom att i stället använda en specifikation får modellen rätt kontext för hur testerna ska fungera, vilket resulterar i betydligt bättre tester.

#### Var det syns i mitt arbete

- PR #81 (7/12), skripten `ai-review`, `ai-explain` och `ai-test` med det gemensamma anropet i `lib/claude.mjs`, och arbetsflödet `ai-review.yml` som kommenterar varje PR utan att kunna göra jobbet rött (94c44a3)
- PR #81, prompterna som separata filer med roll, projektkontext och svarsstil (9ea342b, e1c19ed), och mapparna som granskas, med kostnaden i `docs/ai-in-pipeline.md`
- Skriptet `ai-test`, som tar emot en specifikation tillsammans med källfilen (PR #81, `docs/ai-in-pipeline.md`). Labben, där vi undersökte hur tester genereras med och utan specifikation, syns inte i teamrepots commits

#### Kvar att förstå

Jag funderar på att vi i praktiken lämnar över säkerheten till en tredje part när diffen skickas till Anthropic. Oavsett hur tillförlitlig aktören är så ligger datan inte längre i våra händer när den väl skickats. Även om Anthropic anger att de raderar inmatningen inom 30 dagar så är det deras egna uppgifter, och vi utgår från att vi inte har något avtal som garanterar noll datalagring.

#### Siktar på VG

Nej.

### Vecka 50 - Tekniska motiveringar

#### Vad jag förstått

Projektet har varit mycket utmanande med många nya tekniker och koncept att sätta sig in i. Det jag är mest stolt över är samarbetet kring de veckovisa implementationerna, där vi alltid varit sakliga och tydliga i vår kommunikation. Vi har också hållit en god ton mot varandra när vi tagit beslut.

Dessutom har vi arbetat mycket med mobprogrammering, vilket återspeglas i att jag ligger långt under de andra i gruppen när man tittar på commits på GitHub. Det beror inte på bristande engagemang eller initiativ, utan på att vi oftast samlats på plats för att alla ska få en gemensam uppfattning om varje steg vi byggde och implementerade tillsammans.

Något jag däremot vill kritisera i kursen är uppgifterna, som har varit svåra att tyda. Ordvalen och meningsbyggnaden i beskrivningarna har i många fall varit så otydliga att vi har behövt använda AI för att förklara vad uppgifterna faktiskt innebär.

#### Var det syns i mitt arbete

Överallt.

#### Kvar att förstå

Den sista veckan har mest varit administrativt arbete, finslip och färdigställning inför redovisningen, så det finns egentligen inget speciellt att ta upp här. Alla veckorna är tydligt dokumenterade.

