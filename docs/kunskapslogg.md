---
title: "Kunskapslogg"
description: "Kunskapslogg för kurserna Cloud, CI/CD och arbetsmetodik samt Avancerad fullstackutveckling."
created: "2026-12-09"
published_date: "2026-12-10"
last_modified_date: "2026-12-10"
version: "1"
---

## Egen reflektion och översikt

Vi har under 13 veckor jobbat med Utpost, en webbplats med friluftstema. Uppgiften har varit att göra webbplatsen produktionsduglig genom små förbättringar, vecka för vecka.

### Vecka 38 - Ramverket och arbetssättet

#### Kursintro, Vue-grunder och ett ärvt system

Vi tar över projektet från "Markus" - uppgiften är att kartlägga webbplatsen och se vad vi har att jobba med samt identifiera fel och brister.

#### Tagg

[M0 - Teamet redo](https://github.com/Jesper-beep/utpost-vue/releases/tag/M0)

#### Egen kommentar

Det var roligt att ta över projektet. Webbplatsen såg juste ut och jag kände mig redo att köra direkt. Jag fick idéer med en gång och var sugen på att komma igång.

Tidigare uppgifter har varit påhittade projekt, men det här kändes på riktigt. Allt fungerade bra. Jag önskar att vi hade fått en vecka till på oss att lära känna koden innan vi gjorde en plan.

### Vecka 39 - Routing, state och CI

#### Routing, state och den första pipelinen

Till största del administrativt arbete: branch protection (grenskydd) på `main`, installera linters och andra verktyg i repot samt sätta upp ett enkelt CI-flöde som fångar fel och stoppar "push till `main`".

Nu finns även en ny arbetsyta för Vue-porten.

#### Tagg

[M1 - Grön pipeline och nytt skal](https://github.com/Jesper-beep/utpost-vue/releases/tag/M1)

#### Egen kommentar

Jag hade aldrig jobbat med Vue förut, men gillade det direkt. Jag är inget fan av JSX, och Vue ligger närmare HTML, som jag tycker om.

Jag har jobbat med pipelines förut, men bara på nybörjarnivå. Det var kul att komma igång med GitHub Actions. Entusiasmen höll i sig, jag gillar teamet och kände mig peppad.

### Vecka 40 - TypeScript och kvalitetssäkring

#### TypeScript genom stacken och kvalitetssäkring

Nu finns en gemensam mapp för typer som både fronten och API:et delar på. Arbetet med att flytta över från React är i full gång. Vi skriver tester samt tar fram en "store" för inloggat läge.

Nu finns även ett typtest i vår CI-pipeline.

#### Tagg

[M2 - Typad och testad](https://github.com/Jesper-beep/utpost-vue/releases/tag/M2)

#### Egen kommentar

Jag har skrivit TypeScript förut, men aldrig på den här skalan. Testning har jag också bara lite erfarenhet av, men det var kul. Jag önskar att vi hade haft mer tid för testerna.

Vi hade mycket energi i början, och jag tror att vi gjorde en del saker onödigt krångliga från start.

### Vecka 41 - NoSQL och containrar

#### NoSQL och containrar

Vi introducerar en till databas: MongoDB, vars jobb är att spara data för "turer". Den används parallelt med Postgres, vår primära databas.

Utpost flyttas över till Docker.

#### Tagg

[M3 - Data på rätt plats](https://github.com/Jesper-beep/utpost-vue/releases/tag/M3)

#### Egen kommentar

Jag har jobbat med Postgres förut och gillar det. SQL är ett kul språk som är lätt att läsa. Till en början tyckte jag inte om MongoDB. Jag tyckte att en ny databas var en dålig idé, och eftersom jag kunde så lite om den tyckte jag nästan att den hade införts med flit för att krångla till det.

I slutet av projektet förstod jag MongoDB bättre, och vad den är till för. Jag föredrar fortfarande Postgres.

Jag har använt Docker privat ett tag, så det känns ganska naturligt för mig. Det var kul att vara den i teamet som hade lite koll på det. Samtidigt kan Docker kännas ganska långsamt att jobba med, och jag minns att det var svårt att testa sig fram och experimentera med olika saker.

### Vecka 42 - GraphQL

#### GraphQL och containeravbildningar i pipelinen

Vi introducerar GraphQL, som kommer att användas parallelt med REST. Vi gör detta för att bland annat "snabba upp" startsidan, som visar mycket data från olika "ställen".

Utpost går nu att köra helt i Docker.

#### Tagg

[M4 - GraphQL-API v1](https://github.com/Jesper-beep/utpost-vue/releases/tag/M4)

#### Egen kommentar

GraphQL var ännu en sak som jag inte gillade från början. Det kändes svårt, och jag kunde inte förstå varför man alltid skickar POST och alltid får svar med HTTP-statuskod 200. Jag kommer från SEO och har jobbat som content manager och webbredaktör, så det kändes fel att visa och göra något som inte är sant.

Jag tyckte också att REST var bäst. "En sak för varje sak" är lätt att förstå och välstrukturerat. GraphQL hade jag aldrig jobbat med, och ibland kände jag mig överväldigad av allt jag skulle ta in.

Mot slutet av Utpost började jag gilla GraphQL och förstod vad det är till för. Nu planerar vi att använda det för alla läsningar och bara REST för skrivningar. Jag förstår poängen med att samla anrop för att göra saker snabbare.

### Vecka 43 - GraphQL i klienten

#### GraphQL i klienten och integrationstester

Vi fortsätter med GraphQL-integrationen, åtgärdar ett N+1-problem, samt migrerar turloggar till MongoDB.

Vi skriver integrationstester och gör även det till en del av vår CI-pipeline.

#### Tagg

[M5 - Typad end-to-end](https://github.com/Jesper-beep/utpost-vue/releases/tag/M5)

#### Egen kommentar

Ärligt talat känns den här veckan lite som en dimma. Det har kommit så mycket ny information att jag inte riktigt hunnit ta in allt, och jag har inte heller haft tid att sätta mig ner och gå igenom det ordentligt. Jag har liksom bara förstått det på en ytlig nivå.

### Vecka 44 - Hosting och moln

#### Hosting och moln

Utpost flyttar till molnet (Azure). Vi tar bort React-applikationen helt.

#### Tagg

[M6 - I molnet](https://github.com/Jesper-beep/utpost-vue/releases/tag/M6)

#### Egen kommentar

Det tog ett tag att komma igång med Azure. Jag hade problem att logga in, och när jag väl kom in fanns det så mycket där. Som tur var fick vi skript och instruktioner på en workshop. Plötsligt slutade mitt konto att fungera, och vi var tvungna att byta till en annan teammedlems konto. Det var jobbigt.

Vi gjorde mycket tester och mätningar. Då tyckte jag att det tog för mycket tid, och först senare förstod jag varför vi gjorde det. Jag fick också en introduktion till GitHub och Azure i terminalen, vilket var bra.

Även den här veckan blev lite "dimmig", eftersom det var så mycket nytt. Jag ville hellre koda på själva appen än göra allt det andra.

### Vecka 45 - Serverless

#### Serverless

Vi börjar använda Azure Functions för att användare ska kunna ladda upp bilder. Vi ägnar även veckan åt olika mätningar kopplat till just "molnet" och "serverless".

#### Tagg

[M7 - Ut ur request-tråden](https://github.com/Jesper-beep/utpost-vue/releases/tag/M7)

#### Egen kommentar

Introduktionen till Azure Functions var kul. Den tog upp ett problem som jag har stött på tidigare, i ett annat sammanhang utanför det här projektet. Vi hade jobbat med bildkomponenten och behövde lägga extra tid på att få den att fungera tillsammans med Azure. Även här blev det mycket testande och flera steg att ta sig igenom.

Jag kände mig återigen lite utanför min komfortzon. Vi i gruppen behövde fatta beslut trots att vi hade begränsad kunskap och ont om tid, vilket gjorde att jag ibland kände mig lite stressad.

### Vecka 46 - OWASP

#### OWASP topp 10 i vår egen stack

Vi jobbar med säkerheten kring Utpost: hashing av lösenord, en säkerhetskontroll i CI-flödet samt mindre "hygienfixar".

#### Tagg

[M8 - Säkrad](https://github.com/Jesper-beep/utpost-vue/releases/tag/M8)

#### Egen kommentar

Säkerhet är alltid kul, men jag tyckte att vi la för mycket tid på att lära oss allmänna saker och bygga en ny pipeline i stället för att rätta saker i Utpost. Jag förstod allt, men all dokumentation kändes som ett slitgöra. Jag tyckte att jag hade kommit för långt från programmeringen och själva webbappen.

Ju större Utpost blev, desto längre tog allt på grund av alla kontroller, tester och steg i pipelinen. Även det här ämnet hade jag velat ha två veckor på i stället för en.

### Vecka 47 - Headless CMS

#### Headless CMS

Utpost kopplas till Contentful. Nu kan "redaktionen" publicera innehåll till Utpost.

#### Tagg

[M9 - Innehållet ut ur databasen](https://github.com/Jesper-beep/utpost-vue/releases/tag/M9)

#### Egen kommentar

Contentful och CMS kändes bekant för mig sedan tidigare. Däremot hade jag aldrig kopplat ett CMS till en webbplats förut, så det var en rolig och lärorik upplevelse. Även här hade jag gärna haft lite mer tid. Jag har flera egna sidoprojekt, och det här momentet öppnade verkligen upp nya möjligheter för mig.

Återigen kom det mycket ny information på kort tid. Vi var lite mer än halvvägs in i projektet, och jag började märka att engagemanget i teamet sjönk lite. Jag kände ett ansvar för att projektet skulle gå framåt och valde därför att lägga ner extra tid.

### Vecka 48 - Rendering, prestanda och struktur

#### Snabb

Vi börjar mäta prestanda med Lighthouse samt åtgärdar problem som Lighthouse hittar.

Nu finns även ett prestandatest i vår CI-pipeline.

#### Tagg

[M10 - Snabb](https://github.com/Jesper-beep/utpost-vue/releases/tag/M10)

#### Egen kommentar

Som content manager och teknisk SEO-specialist är Lighthouse och prestanda något jag känner mig hemma med. Det här var utan tvekan den roligaste veckan, och den gav mig ny energi att fortsätta.

Veckorna innan hade känts lite dimmiga, och jag hade inte riktigt hunnit förstå allt på djupet. Därför kändes det extra bra att få jobba med webbappen igen, den här gången med fokus på att hitta och åtgärda fel. Vi hade också en liten tävling i skolan där vi skulle identifiera prestandaproblem och försöka förbättra resultaten. Den som fick bäst resultat vann!

Veckan var annorlunda, och jag har fått tillbaka en del av min motivation!

### Vecka 49 - AI i flödet

#### AI i flödet

Vi lägger in skript som använder en språkmodell för att bland annat skriva tester och förklara kod.

Nu finns en AI-granskning i vår CI-pipeline som kommenterar våra pull requests.

#### Tagg

[M11 - AI i flödet](https://github.com/Jesper-beep/utpost-vue/releases/tag/M11)

#### Egen kommentar

Det var kul att jobba med AI, och jag la extra tid på att anpassa allt den här veckan. Återigen hade jag velat ha en vecka till för att experimentera med AI i pipelinen. AI får en allt större roll i utvecklingen, så det var ett roligt sätt att prova på AI utanför  det "vanliga arbetet". Med mer tid hade jag säkert kommit på fler kul saker att göra!

### Vecka 50 - Tekniska motiveringar

#### Rapport och redovisning (projektets slutexamination)

Slutrapport av arbetet med Utpost där vi pratar om hur vi jobbat under veckorna samt vilka beslut vi tagit och varför.

#### Tagg

[M12 - Rapport och redovisning (projektets slutexamination)](https://github.com/Jesper-beep/utpost-vue/releases/tag/M12)

#### Egen kommentar

Hela projektet har varit tungt på dokumentation. Jag förstår att det är viktigt att dokumentera och att det ingick i kursen, men det blev så mycket. Projektet hade vuxit och hade många delar, men ändå kändes det som att vi inte hade åstadkommit något, eftersom vi fortfarande inte hade en fungerande app. Utpost var inte färdigt. När vi fick uppgiften trodde jag hela tiden att det skulle bli komplett.

Även om vi inte genomförde varje del perfekt, och en del saker ännu inte har landat, var det en bra lärdom. Jag har mycket mer kunskap och fler verktyg i verktygslådan till kommande projekt.

Vid den här tiden hade en i teamet lämnat projektet för ett jobb, och en annan hade mycket eget arbete kvar. Jag tyckte att det fanns så mycket kvar att göra: läsa om dokumentationen, uppdatera där det behövs, polera, förbereda en presentation och slutföra individuella uppgifter och loggar. Teamet är bra, men ibland kände jag mig väldigt ensam med projektet.

## Arbetet vecka för vecka

### Vecka 38 - Ramverket och arbetssättet

#### Vad jag förstått

Med Vue delar jag upp sidan i mindre komponenter. Varje komponent har sin egen mall, logik och stil. Data flödar nedåt: en förälder skickar värden till ett barn via props. Barnet ska inte ändra dessa värden, eftersom datan tillhör föräldern. Om barnet vill meddela att något har hänt skickar det i stället en händelse med emit, som föräldern kan lyssna på.

Ett exempel är GuideCard, som får en guide som prop och ansvarar för att visa den. Jag skriver komponenterna med Composition API och `<script setup lang="ts">`.

Arbetssättet hänger ihop med hur vi samarbetar i projektet. Vi arbetar i egna grenar och använder pull requests. Ingen kod slås ihop med main utan att först ha godkänts och passerat alla kontroller.

#### Var det syns i mitt arbete

- PR #34, där Vue-klienten blev en egen arbetsyta i monorepot

#### Kvar att förstå

Biome trodde att många Vue-importer saknades eftersom vi hade konfigurerat det fel. Vi hittade lösningen genom att söka på nätet och aktiverade bättre stöd för Vue i `biome.json`. I efterhand hade jag velat undersöka lite mer vilka alternativ det fanns innan vi bestämde oss för Biome.

#### Siktar på VG

Nej.

### Vecka 39 - Routing, state och CI

#### Vad jag förstått

Vue Router kopplar en adress till en vy. En rutt som `/guider/:slug` matchar bara adressens form. Om guiden finns avgör komponenten först när den frågar API:et. Regeln längst ned, `/:pathMatch(.*)*`, fångar alla andra adresser och visar `NotFound`. Våra tester går igenom alla rutter och kontrollerar att varje länk och sidtitel är unik och att okända adresser leder till `NotFound`.

Routern skickar den som inte är inloggad till `/logga-in` när sidan kräver inloggning. Det gör den med `beforeEach` (en funktion som körs före varje sidbyte). Kontrollen hjälper användaren men skyddar inget, eftersom någon kan anropa API:et direkt. Därför måste API:et kontrollera själv. Tillstånd (state) som flera komponenter behöver, till exempel vem som är inloggad, ligger i en Pinia-store i stället för i en enskild komponent. Detta eftersom hela appen behöver veta det. Tillståndet ligger i minnet, så en omladdning av sidan tömmer det och routern skickar användaren till inloggningen.

CI (continuous integration) betyder att koden kontrolleras automatiskt varje gång någon öppnar en pull request. Vår pipeline kör lint, typkontroll, tester och bygge på Ubuntu, macOS och Windows. En i teamet använder Windows och hade problem med projektet, så vi ville testa där. Dom andra använder macOS, och Ubuntu är standard. Med `fail-fast: false` körs alla tre systemen klart även om ett misslyckas, så vi ser vilket system som felar. Reglerna på `main` kräver en godkännare och gröna kontroller, och grenen ska vara uppdaterad mot `main` innan den slås ihop.

#### Var det syns i mitt arbete

- PR #40, sidhuvud, navigering och sidfot med sidtitel i routern, och PR #41, Pinia-store
- PR #30, stavningskontroll, markdownlint och pre-commit-hook, och PR #38, pipelinen med ny Node-version och stöd för macOS och Windows, samt `docs/pipeline.md`

#### Kvar att förstå

Två grenar kan vara gröna var för sig och ändå orsaka problem när de slås ihop. Om en gren till exempel byter namn på `lengthKm` och en annan lägger till en komponent som fortfarande använder det gamla namnet, har de aldrig testats tillsammans. Därför behöver en gren vara uppdaterad mot `main` innan den slås ihop. På så sätt körs kontrollerna på den sammanslagna koden, och eventuella fel upptäcks i pull requesten i stället för på `main`.

Nackdelen är att varje gren behöver köra om kontrollerna efter varje ny merge. Jag vet inte riktigt hur vi skulle hantera det om många grenar väntade samtidigt. Jag har inte heller undersökt om en merge queue skulle kunna vara ett alternativ.

#### Siktar på VG

Nej.

### Vecka 40 - TypeScript och kvalitetssäkring

#### Vad jag förstått

TypeScript lägger typer på koden, så många fel syns innan koden körs. Delade typer ligger i arbetsytan `shared`, så `api` och `client` använder samma form på datan. `npm run typecheck` kontrollerar båda, och `vue-tsc` kontrollerar även mallarna i `.vue`-filerna. Byter någon namn på `lengthKm` i den delade typen syns felet i `GuideCard` när typkontrollen körs, inte först när en besökare öppnar sidan.

Routern är vanlig JavaScript och typkontrolleras inte, så den behöver tester. Typerna visar bara att datan har rätt form. Vad som visas på skärmen måste ett test kontrollera.

Vi testar med Vitest på nivåerna enhet, struktur, regression och integration. Ett regressionstest skrivs när en bugg har rättats och ska misslyckas utan rättningen. Ett test av en guide som finns hade klarat sig även före rättningen. Ett regressionstest för felet med en guide som saknas ska i stället visa en guide som inte finns, låta ett påhittat API svara med HTTP-statuskod 404 och kontrollera att besökaren inte får en tom sida.

Testerna använder påhittade svar i stället för att anropa det riktiga API:et. På så sätt kan vi styra vad som händer, testa olika fel, som till exempel HTTP-statuskod 404, och slippa ha en databas igång. Lint, stavningskontroll och typkontroll körs på varje pull request, vilket gör att många fel upptäcks redan innan någon börjar granska koden.

#### Var det syns i mitt arbete

- PR #41, arbetsytan `shared` och kommandot `typecheck`, och PR #45, typer på komponenterna och `bigFetch`
- PR #50, testerna för routern och `docs/testing.md`

#### Kvar att förstå

Hur vi testar sådant som användaren ser och upplever, till exempel tillgänglighet och CSS-konventioner. Det har vi inte testat än.

#### Siktar på VG

Nej.

### Vecka 41 - NoSQL och containrar

#### Vad jag förstått

I en dokumentdatabas som MongoDB lagras sådant som hör ihop ofta i samma dokument. För en tur bäddar jag till exempel in punkterna direkt i turens dokument. Användare och guider refererar jag däremot till med `userId` och `guideId`, eftersom deras information ändras på ett ställe men används av många olika turer. MongoDB använder vi i stället för turloggarna, som vi flyttade under vecka 43. Det innebär att appen använder båda databaserna.

Vi mätte 544 kB i MongoDB jämfört med 648 kB i Postgres för 200 turer, vilket är ungefär 16 % mindre. Trots det valde vi att behålla turerna i Postgres. Vi bedömde att en relationsdatabas är lättare att överblicka, att laget har mer erfarenhet av Postgres och att ett Postgres-schema är lättare för nya utvecklare att förstå. Det är en bedömning, inte en mätning. Två databaser ger dessutom extra jobb.

Ett problem vi hade var att det gjordes 201 databasfrågor. Först hämtades listan med 50 turer, och sedan gjordes fyra frågor till för varje tur. Det här kallas ett N+1-problem. Vi saknade dessutom index. När vi lade till ett index på `tour_id` blev en fråga ungefär fyra gånger snabbare (0,257 ms jämfört med 0,058 ms), eftersom databasen då kan hitta rätt rader direkt. Ett index minskar däremot inte antalet frågor, så den delen av problemet löste vi först under vecka 43.

En container är ett "paket" som innehåller ett program och allt det behöver för att köras på olika datorer. Docker Compose gör det möjligt att starta Postgres, MongoDB, `api` och `client` tillsammans. En sak att tänka på är att containrarna kör koden från när containeravbildningen byggdes. Därför behöver jag bygga om den efter varje kodändring.

#### Var det syns i mitt arbete

- PR #55, MongoDB i projektet, PR #56 och `docs/decisions/databas.md`
- PR #55, Docker-uppsättningen, PR #58, bygge och publicering av containeravbildningar i pipelinen, `api/Dockerfile` och `client/Dockerfile`

#### Kvar att förstå

Siffrorna bygger på seedad data med 20-39 punkter per tur. Jag vet däremot inte hur resultatet skulle se ut med en riktig tur som har runt 300 punkter.

#### Siktar på VG

Nej.

### Vecka 42 - GraphQL

#### Vad jag förstått

GraphQL har en gemensam adress, `/graphql`, där klienten själv väljer vilka fält den vill hämta. Startsidan gick från fyra anrop till ett. Databasen fick fortfarande göra lika många frågor som tidigare, så det var framför allt nätverkstrafiken som förbättrades. Svaret blev bara 16 % mindre, eftersom GraphQL kan välja vilka fält som ska hämtas, men inte korta ner själva textinnehållet.

GraphQL löste däremot inte N+1-problemet, alltså att en extra databasfråga görs för varje rad i en lista. För 50 turer blev det 191 databasfrågor jämfört med 201 tidigare. Vi bestämde därför att använda GraphQL som ett komplement till REST. Läsningar som annars skulle kräva flera anrop går via GraphQL, medan inloggning, bilder och operationer som ändrar data stannar i REST.

GraphQL kan returnera HTTP-statuskod 200 även när det finns fel i själva GraphQL-anropet, eftersom förfrågan nådde servern och kunde behandlas. Felen finns då i stället i svarets JSON, under nyckeln `errors`, bredvid `data`. urql läser den nyckeln och skickar vidare ett `error` till komponenten. `bigFetch` fångar alla fel, loggar dem i konsolen och returnerar en tom lista. Det gör att sidan kan sluta fungera utan att det blir tydligt för användaren varför.

Den 1 december bestämde vi att alla läsningar går via GraphQL och alla skrivningar via REST.

#### Var det syns i mitt arbete

- PR #60 och `docs/decisions/api-stil.md`

#### Kvar att förstå

Hur jag håller cachen i urql (GraphQL-klienten) uppdaterad när ändringar görs via REST. urql känner inte till ändringarna, så en sida med standardinställningen `cache-first` fortsätter att visa gammal data. `network-only` löser problemet, men då måste servern kontaktas vid varje besök och cachen gör ingen större nytta.

Det finns två alternativ däremellan. `cache-and-network` visar den cachade datan direkt och hämtar samtidigt den senaste versionen från servern. Det andra alternativet är att göra en ny hämtning med `network-only` direkt efter en skrivning. Jag vet inte riktigt vilket av alternativen som passar bäst i vårt fall.

#### Siktar på VG

Nej.

### Vecka 43 - GraphQL i klienten

#### Vad jag förstått

Klienten hämtar data med urql och `useQuery`. Typerna genereras från schemat med codegen, vilket gör att `npm run typecheck` fångar upp frågor som använder fält som inte finns.

Vi löste N+1-problemet med DataLoader. Den samlar ihop id:n från alla turer som samtidigt frågar efter sina foton och gör en enda databasfråga för alla. Sedan fördelar den resultaten igen, med ett svar per tur och i samma ordning som id:na. En tur utan foton får en tom lista. Annars riskerar svaren att hamna på fel tur. Nu kräver hämtningen av turlistan högst två databasfrågor i stället för 51, och vi har ett regressionstest som säkerställer att det fortsätter fungera så.

Vi flyttade turloggarna till MongoDB eftersom M5 krävde det. `Tour.logs` hämtar därför loggarna därifrån. Varje turdokument i MongoDB har ett `tourId` som pekar på turens id i Postgres. Problemet är att databaserna inte kan kontrollera kopplingen mellan varandra. Om seedskriptet nollställer Postgres kan turerna få nya id:n, vilket innebär att dokumenten i MongoDB pekar på fel turer eller på turer som inte längre finns. Därför kopierar `npm run migrate:logs` loggarna från Postgres på nytt.

#### Var det syns i mitt arbete

- PR #61 och `docs/testing.md`

#### Kvar att förstå

Efter varje `npm run seed` behöver jag köra `npm run migrate:logs`, eftersom seedskriptet nollställer Postgres men inte MongoDB. Jag tror att seedskriptet skulle kunna starta migreringen automatiskt när det är klart. Senare lade vi till `npm run docker:start`, som kör båda kommandona.

#### Siktar på VG

Nej.

### Vecka 44 - Hosting och moln

#### Vad jag förstått

Stagingmiljön körs i Azure Container Apps, en tjänst där Microsoft hanterar våra containrar. Appen består av fyra containrar som körs som sidecars. De ligger i samma app, kan nå varandra via `localhost` och startas och stängs av tillsammans. När ingen använder appen stängs den av helt. Det innebär att det första anropet efteråt blir en kallstart. Hos oss tog den 32 sekunder.

Vi jämförde Azure med Scaleway, Google Cloud Run och Safespring, men valde Azure eftersom vi får tillgång till en prenumeration via kursen. Det är också viktigt att komma ihåg att stagingmiljön inte är tänkt att fungera som en produktionsmiljö.

Databaserna saknar volymer (lagring som överlever att containern stängs av) och backup. Därför nollställs datan när appen stängs av och startas igen. I stagingmiljön är det inget större problem, eftersom datan är påhittad och kan läggas in på nytt. I en produktionsmiljö skulle däremot användarnas konton och turer försvinna. Därför behövs hanterade databaser (databaser som molnleverantören ansvarar för att driva och säkerhetskopiera).

#### Var det syns i mitt arbete

- PR #63, #64, #65 och #66 samt `docs/decisions/hosting.md`

#### Kvar att förstå

Vad stagingmiljön kostar är lite svårt att säga exakt. Gratiskvoten är 180 000 vCPU-sekunder per månad för hela klassen. Med 1,75 vCPU motsvarar det ungefär 28,6 timmars aktiv körtid totalt.

Appen väcks av det första anropet, och varje merge till `main` väcker den också, eftersom driftsättningen väntar på `/api/health` i upp till fem minuter. Jag vet inte exakt hur många timmar appen har varit igång. Vi har inte heller kunnat komma åt kostnadsanalysen i Azure-portalen, så uppskattningen är 0 kr, men jag kan inte bekräfta det.

#### Siktar på VG

Nej.

### Vecka 45 - Serverless

#### Vad jag förstått

Serverless innebär att jag skriver en funktion som molnet kör när den behövs. Vi flyttade bildbehandlingen med `sharp` från API:et till en Azure Function. När API:et behandlade bilder låg svarstiden för `/api/health` som högst på 1 215 ms (median). Efter flytten sjönk den till 25 ms, uppmätt lokalt med en ersättning för funktionen.

Anledningen är att bildbehandling belastar processorn mycket. Tidigare kördes den i samma process som hanterade `/api/health`, inloggningar och GraphQL. Det gjorde att de andra anropen fick vänta medan bilderna behandlades. Nu sköts bildbehandlingen av funktionen, separat från API:et. Funktionen körs bara när någon laddar upp en bild och stängs av när den inte längre behövs.

I Azure märkte vi ingen mätbar skillnad mellan en kall och en varm instans. Vi använder inte Serverless Framework. Tillägget för Azure arkiverades den 9 december 2024, och vi har inte testat det.

#### Var det syns i mitt arbete

- PR #69, lokalt testskript och dokumentation när jag tog över efter PR #68, PR #79 och #80, rättningar av funktionen, samt `docs/decisions/serverless.md`

#### Kvar att förstå

Hur mycket av de 19 sekunderna per bild som går åt till AVIF-kodning (ett bildformat), och hur mycket som beror på instansens processorkraft, vet jag inte ännu. För att ta reda på det skulle jag köra samma bild med samma kod på en starkare instans.

Om tiden sjunker ungefär i proportion till den extra processorkraften tyder det på att instansen är flaskhalsen. Om tiden knappt förändras kan det bero på att själva kodningen tar lång tid eller att den bara använder en processorkärna. Då skulle jag göra ett andra test och koda samma bild i ett annat format för att se om det gör någon skillnad.

#### Siktar på VG

Nej.

### Vecka 46 - OWASP

#### Vad jag förstått

OWASP Top 10 listar de tio allvarligaste säkerhetsriskerna i webbappar. Vi gick igenom dem en i taget i `docs/security.md`. En viktig sak vi lärde oss var att skyddet måste finnas i API:et. En kontroll i webbläsaren kan hjälpa användaren, men den som anropar API:et direkt, till exempel med curl, kan gå förbi den.

Vi sparar lösenord som hashvärden (resultatet av en beräkning som inte går att vända på) tillsammans med salt. Vi började med scrypt och bytte senare till Argon2id. Saltet är ett slumpmässigt värde som varje användare får och som används när hashvärdet beräknas. Det gör att två användare med samma lösenord ändå får olika hashvärden. Om en angripare lyckas knäcka ett hashvärde får den alltså inte automatiskt tillgång till andra konton med samma lösenord. Det gör också färdiga tabeller med vanliga lösenord mindre användbara.

Våra token gäller i en timme och lagras i minnet i stället för i `localStorage`. Ett skript som någon lyckats smyga in på sidan kan enkelt läsa innehållet i `localStorage`, medan en token som bara finns i minnet är svårare att komma åt. Det är dock inget helt säkert skydd. Nackdelen är att användaren loggas ut när sidan laddas om.

SQL-frågor använder parametrar för sökordet, så att databasen inte kan tolka det som kod. För varje säkerhetsbrist vi har rättat har vi också lagt till ett test som misslyckades innan vi gjorde ändringen. Skanningen i pipelinen (npm audit, Trivy och ZAP) fångar nya brister.

#### Var det syns i mitt arbete

- PR #70 och `docs/security.md`

#### Kvar att förstå

Hur vi kan lösa problemet med att användaren blir utloggad när sidan laddas om är något vi behöver titta vidare på. Nästa steg skulle vara att införa en refresh-token i en `httpOnly`-cookie. En sådan cookie skyddas av webbläsaren, vilket innebär att ett skript som någon lyckats smyga in på sidan inte kan läsa den, till skillnad från innehåll i `localStorage`.

Nackdelen är att webbläsaren skickar med cookies automatiskt, även vid anrop från andra webbplatser. Det öppnar för CSRF (cross-site request forgery), där en annan webbplats försöker få webbläsaren att skicka ett anrop utan användarens vetskap. Jag vet ännu inte exakt hur vi skulle skydda oss mot det. Ett alternativ är att använda cookiens `SameSite`-inställning, som styr när webbläsaren får skicka med cookien vid anrop från andra webbplatser.

#### Siktar på VG

Nej.

### Vecka 47 - Headless CMS

#### Vad jag förstått

Ett headless CMS lagrar innehållet och gör det tillgängligt som data, utan att ha en egen webbplats. Det är vår app som bestämmer hur innehållet ska presenteras. Notiserna och guidernas texter ligger i Contentful, och API:et kombinerar dem med resten av informationen om guiden från Postgres. Texten sparas i ett formaterat textformat, med till exempel stycken och rubriker i stället för HTML. På så sätt kan klienten själv styra hur innehållet ser ut.

API:et sparar svaret från Contentful i en minut (en cache). Anledningen är att Contentful tillåter 100 000 anrop i månaden, och utan cache skulle varje sidvisning kunna innebära ett nytt anrop. Nackdelen är att en redaktör annars kan behöva vänta upp till en minut innan en publicering syns. För att lösa det använder vi en webhook, alltså ett anrop som Contentful skickar till API:et när något händer. När en redaktör publicerar något töms cachen direkt.

På en statisk webbplats skulle en publicering i stället kunna starta ett nytt bygge av hela sidan. I vår lösning behöver vi bara tömma cachen.

Det var kursen som valde Contentful åt oss, och jag tycker egentligen att det är mer än vad Utpost behöver.

#### Var det syns i mitt arbete

- PR #75, där jag lade in workshopen i repot och började beslutsdokumentet, PR #76 och `docs/decisions/cms.md`

#### Kvar att förstå

Med en minuts cache och två hämtningar (notiser och guidetexter) blir det som mest ungefär 86 000 anrop i månaden, även om någon besöker sidan varje minut hela månaden. Det är under taket på 100 000. Förhandsgranskningar och en tömd cache efter varje publicering ger några anrop till. Taket skulle bli ett problem först om någon sänkte cachetiden, eftersom 30 sekunder ungefär fördubblar antalet. Jag vet inte hur vi skulle upptäcka att vi närmar oss taket innan läsningen pausas.

#### Siktar på VG

Nej.

### Vecka 48 - Rendering, prestanda och struktur

#### Vad jag förstått

##### Rendering

Med CSR (Client-Side Rendering) byggs sidan upp i webbläsaren. Med SSG (Static Site Generation) görs färdig HTML vid bygget och med SSR (Server-Side Rendering) på servern vid varje besök. Nginx vet inte vilka guider som finns, så en guide som saknas svarar med HTTP-statuskod 200. Vi valde SSG för guider och CSR för turer.

Vi har planerat att Vue ska skicka besökaren till `/404` när en tur saknas, och att nginx ska svara med HTTP-statuskod 404 där. Planen finns i `docs/decisions/rendering.md`, men den är inte byggd. I dag får besökaren en tom sida när en guide saknas.

##### Prestanda

Vi mäter sju sidor med Lighthouse, tre gånger vardera. Startsidans CLS (hur mycket innehållet hoppar medan sidan laddas) gick från 0,276 till 0 när vi började vänta på data med `Suspense`.

Sidhuvudet (header) och sidfoten (footer) är statiska, och CSS lägger sidfoten längst ned även på en tom sida. Sidan ritades först tom, och när datan kom och komponenterna laddades trycktes sidfoten ned, vilket gav layoutskift. `Suspense` väntar tills datan är klar och visar allt på en gång. Prestandapoängen gick från 85 till 99.

Jag motiverade prestandabudgeten i pipelinen. Lighthouse får stoppa en merge när någon av sju sidor ligger under 0,9 i prestanda eller i något av de fem mätvärdena, mätt som median av tre körningar. Medianen är det mittersta värdet, så en enstaka dålig körning drar inte ner resultatet, och tre körningar ger ett ärligare svar än en. Jag valde bort "warn", eftersom en varning går att missa och ett kvitto måste kunna bli rött. Priset är tid och variation. Med samma kod fick Lighthouse 0,61, 0,83 och 0,99, så en körning kan bli röd utan att något är fel. Tar kontrollen mer än 15 minuter byter jag. I dag tar den nästan fem minuter.

##### Struktur

Uppdelningen mellan SSG för guider och CSR för turer känns rimlig, men den har begränsningar. Jag har fått en bättre förståelse för hur rendering, prestanda och serverkonfiguration hänger ihop. Det räcker inte att sidan fungerar i webbläsaren. Även hur den levereras, hur snabbt den visas och hur fel hanteras påverkar helheten.

#### Var det syns i mitt arbete

- PR #78, Lighthouse CI och `docs/performance.md` samt `docs/decisions/rendering.md`
- `docs/teknisk-motivering.md`

#### Kvar att förstå

SSG för guider är beslutat, men ännu inte genomfört. Jag vet inte riktigt hur vi skulle kunna bygga webbplatsen inkrementellt, så att en ändrad guide inte kräver att hela webbplatsen byggs om.

Jag tror att webhooken från Contentful skulle kunna tala om vilken guide som har ändrats, så att bygget bara behöver generera den sidan. För att det ska fungera behöver HTML-filerna ligga utanför containeravbildningen, eftersom nginx i dag serverar filer som är inbyggda i avbildningen. Om något gemensamt ändras, till exempel sidhuvudet, sidfoten, CSS eller guidens mall, behöver däremot alla sidor byggas om, eftersom de delarna finns med i varje sidas HTML.

Jag funderar också på hur jag kan fånga upp sådant som Lighthouse inte mäter, till exempel layout och hur sidan faktiskt känns att använda. Playwright eller en AI-modell via MCP är två idéer som jag inte har provat ännu.

### Eget arbete - omgjord backend

#### Vad jag förstått

##### Varför jag byggde om

Jag drogs mot backenden redan i början av kursen. Jag gillar struktur och hade läst mycket teori som jag ville få möjlighet att testa i praktiken. Backenden hade fått fler och fler filer och skript, och jag började få svårt att hålla koll på allt. Jag ville skapa en struktur där det var enkelt att se vad varje del gör och var den hör hemma.

Koden använde först Express 4, där varje rutt var inlindad i en omslagsfunktion för att fånga fel i asynkrona funktioner. Det kändes som ett hack. Express 5 fångar dom felen automatiskt, så jag uppgraderade och tog bort omslagsfunktionen innan omarbetningen. Zod (ett bibliotek för validering av indata) validerade redan indata på fem rutter. Drizzle (ett bibliotek som låter oss fråga databasen från TypeScript) var installerat men användes inte för några frågor.

Drizzle hade jag jobbat med tidigare, och Zod ville jag använda på fler rutter och i frontenden. Handskriven SQL är bra, men min uppfattning är att branschen nästan alltid använder en ORM (ett bibliotek som kopplar databasens tabeller till kod). Det har jag dock inte undersökt närmare. Jag tittade inte heller på några andra alternativ.

##### Vad jag gjorde

Jag byggde om backenden och delade upp den i `routes`, `services` och `schemas`. Drizzle Kit (verktyget som hör till Drizzle) skapar migreringarna och Zod validerar indata. Jag lade också till relationer mellan tabellerna och index för att förbättra databasens prestanda. Dessutom gick jag över till Drizzle för att få bättre typsäkerhet. Om jag till exempel skriver `tourLogs.tourID` i stället för `tourLogs.tourId` fångar `npm run typecheck` felet innan koden körs.

Det här var första steget. Arbetet lade grunden för fler förändringar, som att flytta alla läsningar till GraphQL, bygga en `me`-rutt och lägga till fler anrop för att skapa, ändra och ta bort användare och guider. Inget av det är gjort ännu.

##### Mätningar och GraphQL

Jag mätte den gamla och den nya backenden på samma dator med påhittad data. Turlistan, `GET /api/tours`, gick från 15,4 ms till 6,6 ms (medianen av 20 anrop), vilket är ungefär 2,3 gånger snabbare. GraphQL-frågan `AllaTurer` låg kvar på ungefär 5 ms, eftersom DataLoader redan fanns sedan M5. Det förvånade mig inte. Vi insåg tidigt att Postgres inte var optimal och att relationer och index skulle lösa det. Det här var mitt sätt att ta tag i problemet.

Jag märkte att andra använde GraphQL för läsningar. Det fick mig att läsa på mer om GraphQL, trots att jag var negativt inställd till det i början av projektet. Jag kom fram till att Utpost visar blandat innehåll, vilket passar bra med GraphQL eftersom en sida kan hämta allt i ett enda anrop. Skrivningar får däremot stanna i REST. Jag gillar att REST är förutsägbart: att till exempel ta bort en användare är en tydlig operation med ett tydligt svar.

#### Var det syns i mitt arbete

- PR #74, uppgraderingen till Express 5 och den första hastighetsbegränsningen, och PR #77, omarbetningen av backenden

#### Kvar att förstå

Det här var mitt första riktiga försök att förbättra en backend, och jag skulle behöva mer tid för att se effekterna av det jag gjorde. Jag lärde mig mest av hastighetsbegränsningen. Första gången begränsade jag hela API:et, vilket blev för aggressivt, så jag flyttade gränsen till bara inloggning och registrering. Det var ett experiment.

#### Siktar på VG

Nej.

### Vecka 49 - AI i flödet

#### Vad jag förstått

##### Skripten och komponenten

Vi fick färdiga skript och en API-nyckel, och uppgiften var att sätta upp en AI-granskning i pipelinen. En språkmodell läser ändringarna i en pull request och skriver en kommentar. Vi lät också en modell skapa en komponent från grunden, som vi sedan förbättrade. Det fanns även ett skript för att skriva tester, men vi skrev inga tester med AI.

Skripten från workshopen gjorde ungefär samma sak som mina, men på ett enklare sätt. Jag flyttade prompterna (instruktionerna till modellen) till separata textfiler, och skriptet sätter ihop rätt prompt beroende på vad det ska göra. Jag lade också till en roll, sammanhang om projektet och tydligare instruktioner för hur svaret ska se ut. Modellen saknade viktig kontext, bland annat beslut som vi hade fattat i gruppen men som inte ingick i kursmaterialet. Jag lade extra tid på det eftersom jag ville förstå hur allt fungerade bättre, och jag föredrar mina egna skript framför dem från workshopen.

Komponenten som modellen skrev var inte särskilt bra och krävde en hel del manuellt arbete från oss. Modellen kommenterade också saker i pull requesten som vi behövde undersöka närmare. Jag skulle inte lita på en AI som saknar hela sammanhanget och inte har tillgång till verktyg eller projektets filer.

##### Varför AI:n bara kommenterar

AI-steget i pipelinen får därför bara lämna kommentarer. Vid granskningen av PR #82 var en av tre punkter som AI:n tog upp felaktig. En AI kan hitta på saker (hallucinera) och kan varken använda appen eller testa den själv, utan kan bara läsa koden. Den kan skicka iväg mig på jakt efter ett fel som inte finns eller fatta beslut åt mig som jag själv vill ha kontroll över.

En felaktig kommentar kostar tid, men det är fortfarande en människa som avgör vad som ska göras. Om AI-steget fick stoppa en merge skulle modellen i praktiken fatta det beslutet i stället. Det tycker jag är för riskabelt för en app som ska användas av riktiga användare.

#### Var det syns i mitt arbete

- PR #81, skripten för AI-granskningen, och PR #82, `docs/decisions/ai-granskning.md`

#### Kvar att förstå

Beslutet om hur vi använder AI bygger på granskningen av en enda pull request. Jag vet inte om samma slutsats skulle hålla om vi testade det på många fler.

Jag hade gärna haft mer tid att hitta något riktigt användbart sätt att använda AI i projektet, något som faktiskt hjälper oss eller förbättrar det arbete vi redan har gjort. Jag hade också velat lägga mer tid på att testa AI för att skriva tester.

#### Siktar på VG

Nej.

### Vecka 50 - Rapport och redovisning

#### Vad jag förstått

Jag är mest stolt över prestandastegen, och över att vi tog oss tid att förbättra designen. Dom flesta besluten var inte våra att fatta, och ibland var vi inte överens, till exempel om att införa en ny databas.

Om jag började om skulle jag delegera arbetet bättre och se till att alla bidrar lika mycket. Jag hade också velat ha mer tid för besluten. När vi startade projektet hade jag en vision, men det här är en kurs och vi fick följa den. Även om jag inte höll med om allt öppnade den mina ögon för mer av det som finns. Mitt smörgåsbord växer.

Att lära sig nytt är kul, eftersom man hittar vad man gillar och hur man vill göra saker.

#### Var det syns i mitt arbete

I alla commits, på lektionerna och på alla workshops.

#### Kvar att förstå

Alldeles för mycket!
