# Utpost

Plattform för friluftsdestinationer. Redaktionella guider, användarnas egna turer och bilder.

## Arkitektur

Så hänger delarna ihop. Pilarna visar vem som anropar vem.

```mermaid
flowchart LR
  B[Webbläsaren] --> K["client: nginx och Vue"]
  K -->|"/api, /graphql, /uploads"| A["api: Express och GraphQL"]
  A --> P[("Postgres")]
  A --> M[("MongoDB")]
  A --> C["Contentful"]
  C -->|"webhook till /api/cms/webhook"| K
  A -->|"bilderna"| F["Azure Function: process-image"]
  subgraph ACA["Azure Container Apps (stagingmiljön)"]
    K
    A
    P
    M
  end
  G["GitHub Actions"] -->|"avbildningar"| R["GitHub Container Registry"]
  G -->|"driftsättning"| ACA
  ACA -->|"hämtar avbildningar"| R
  G -->|"publicerar"| F
```

### Var delarna körs

Med allt i Docker kör Docker Compose klienten, API:et, Postgres och MongoDB lokalt. I molnet körs alla fyra som en app i Azure Container Apps. Det är vår stagingmiljö (en generalrepetition före produktion). Containrarna delar `localhost`, och bara klienten är tillgänglig utifrån.

Bildfunktionen är en separat Azure Function. Lokalt startar du den själv på port 7071, se [Bildfunktionen](#bildfunktionen).

Contentful är ett CMS där redaktörerna skapar och hanterar innehållet. Det körs som en separat tjänst utanför repot. När en redaktör publicerar något anropar Contentful API:et via en webhook (ett automatiskt anrop). API:et tömmer då sin cache och hämtar det senaste innehållet på nytt.

### Skillnader i molnmiljön

- Azure stänger av appen när den inte används. Det första anropet efter en paus tog 32 sekunder när vi mätte, se [hosting.md](docs/decisions/hosting.md#konsekvenser)
- Databaserna saknar persistent lagring och fylls därför med testdata på nytt varje gång appen startar efter en paus
- `API_UPSTREAM` pekar på `localhost:4000` i stället för `api:4000`
- Vid varje merge till `main` uppdaterar pipelinen avbildningarna för `api` och `client` och sätter lösenordet för testkontona

Bakgrunden till besluten finns under [Dokumentation](#dokumentation).

## Kom igång lokalt

Hämta koden först. Sedan kan du köra Utpost på två sätt: med allt i Docker eller med bara databaserna i Docker. Båda behöver `.env`-filer, se [Miljövariabler](#miljövariabler). För att ladda upp bilder behöver du också starta [bildfunktionen](#bildfunktionen).

### Det här behöver du

- Git och Node 24.7 eller senare
- OrbStack, Podman eller Docker
- Azure Functions Core Tools (`func`) för bildfunktionen. Det går också utan, se [Bildfunktionen](#bildfunktionen)

### Hämta koden

```sh
git clone https://github.com/Jesper-beep/utpost-vue.git
cd utpost-vue
npm install
npm run prepare
```

`npm run prepare` installerar en Git hook (ett skript som Git kör automatiskt). Vår Git hook kör lint, säkerhetsskanning, typkontroll och tester före varje commit. Du måste köra kommandot själv, eftersom `ignore-scripts` är satt till `true` i `.npmrc`-filen.

För att vår Git hook ska gå igenom måste Utpost köras i Docker, eftersom `npm run security` skannar webbplatsen medan den kör. `npm test` kräver dessutom att databaserna är igång och fyllda med testdata.

### Allt i Docker

Databaserna, API:et och klienten körs i containrar.

```sh
cp .env.example .env
npm run docker:up
```

Databaserna fylls med testdata av sig själva vid första starten, eftersom Compose sätter `SEED_ON_START=1`.

`npm run docker:start` är ett alternativ till `docker:up`. Det startar containrarna på samma sätt och fyller sedan databaserna med testdata på nytt från din dator, så det kräver `api/.env`.

- Klienten ligger på <http://localhost:3001>, tillsammans med `/api/health` och `/graphql`
- API:et har ingen egen port. Klienten skickar vidare `/api` och `/graphql` till det inne i Docker

#### Efter kodändringar

- Containrarna kör koden som fanns när dom byggdes. Kör därför `npm run docker:up` igen för att bygga om och se dina ändringar

#### Vue-klienten (`client/`) med Vite i stället för nginx

Docker kör Vue-klienten (`client/`) med nginx. Under utveckling rekommenderar vi att du kör den via Vite i stället. Då ligger API:et och databaserna kvar i Docker och bara klienten körs via Vite.

Vite skickar `/api`, `/uploads` och `/graphql` vidare till `http://localhost:4000`, men API:et i Docker har ingen publicerad port.

Lägg därför till porten under `api` i `compose.yaml`:

```yaml
api:
  ports:
    - "127.0.0.1:4000:4000"
```

Kör sedan `npm run docker:up` igen. Lägg inte in ändringen i repot.

Byt därefter från nginx till Vite:

```sh
npm run docker:client:stop
npm run dev:client
```

- `npm run docker:client:stop` stoppar nginx
- `npm run dev:client` startar Vite

Eftersom nginx och Vite använder samma port, `3001`, måste du stoppa den ena innan du startar den andra.

- När du kör via Vite så använder du `Ctrl+C` i terminalen för att avbryta
- Därefter kan du använda `npm run docker:client:start` för att köra klienten via nginx igen

#### Felsökning och övrigt

- Kontrollera API:et med `curl localhost:3001/api/health`. Båda databaserna ska visa `ok`: `{"mongodb":"ok","ok":true,"postgres":"ok","sha":"dev"}`
- Felsöker du API:et direkt behöver du också porten 4000 i `compose.yaml`, på samma sätt som för Vite ovan
- Öppna <http://localhost:3001/graphql> i webbläsaren för GraphiQL
- API:et loggar databasfrågorna för varje GraphQL-fråga: `docker logs utpost-api | grep graphql`
- Stoppa med `npm run docker:down`
- Stoppa och ta bort databaserna med `npm run docker:reset`, kör sedan `npm run docker:up`. Databaserna fylls med testdata och migreras av sig själva vid start
- Vill du nollställa testdatan utan att ta bort databaserna kör du `npm run docker:seed` och sedan `npm run docker:migrate-logs`. `docker:seed` nollställer bara Postgres, och utan `docker:migrate-logs` stämmer mätpunkterna i MongoDB inte med turerna

### Bara databaserna i Docker

Databaserna körs i Docker, resten körs på din dator med `npm run dev`. Det ger snabbare omladdning när du utvecklar.

```sh
cp .env.example .env
cp api/.env.example api/.env
cp client/.env.example client/.env
npm run dev:databases
npm run seed
npm run migrate:logs
npm run dev
```

- Klienten ligger på <http://localhost:3001>
- API:et ligger på <http://localhost:4000>
- Det finns inget `npm start` i roten, använd `npm run dev`
- Postgres nås på port `5433` och MongoDB på port `27017` från din dator
- Kör `npm run migrate:logs` efter varje `npm run seed`. `npm run seed` nollställer Postgres men inte MongoDB
- Stoppa databaserna med `npm run docker:down`

Stoppa containrarna med `npm run docker:down` innan du byter sätt. Annars är porten 3001 upptagen.

### Logga in

Testdatan har tolv användare med samma lösenord. Dom två första är:

- `redaktor@utpost.se` är redaktör och får ändra guider via API:et
- `medlem@utpost.se` är en vanlig medlem

Lokalt är lösenordet `hemligt123`. I stagingmiljön är det värdet i hemligheten `SEED_PASSWORD`, se [Var hemligheterna finns](#var-hemligheterna-finns).

### Bildfunktionen

En Azure Function i `functions/` behandlar bilderna. Den måste köra för att en uppladdning ska fungera, oavsett hur du kör Utpost.

Du behöver Azure Functions Core Tools (`func`). Kör sedan i en egen terminal:

```sh
npm --prefix functions install
cp functions/local.settings.example.json functions/local.settings.json
npm --prefix functions start
```

Har du inte `func` kan du köra skriptet `scripts/lokal-funktion.mjs` i stället. Det är en liten Node-server som behandlar bilderna med samma kod som funktionen och lyssnar på samma adress. Skriptet använder `sharp` från `functions/`, så installera funktionens beroenden först:

```sh
npm --prefix functions install
node scripts/lokal-funktion.mjs
```

- Funktionen lyssnar på <http://localhost:7071/api/process-image>
- Compose pekar API-containern dit med `IMAGE_FUNCTION_URL`. Kör du API:et på din dator måste `IMAGE_FUNCTION_URL` i `api/.env` vara `http://localhost:7071/api/process-image`
- Kör funktionen inte får uppladdningen HTTP-statuskod 502
- Funktionens tester körs med `npm --prefix functions test`
- Beslutet och mätningarna står i [serverless.md](docs/decisions/serverless.md)

## Kom igång i molnet

Stagingmiljön finns redan på <https://utpost-staging.yellowisland-a04de7fc.swedencentral.azurecontainerapps.io>, och pipelinen driftsätter varje merge till `main`, se [pipeline.md](docs/pipeline.md). Adressen `/api/health` visar vilken commit den kör. Behöver du åtkomst till Azure eller GitHub kan du fråga någon i teamet.

### Sätt upp en ny stagingmiljö

Stegen nedan behövs bara om ni bygger upp stagingmiljön från början. Du behöver Azure CLI (`az`), GitHub CLI (`gh`) och en resursgrupp i Azure där du har rollen Owner eller User Access Administrator.

`SHA` är hela hashvärdet för en commit på `main` som pipelinen har byggt avbildningar för. `SEED_PASSWORD` är lösenordet för testkontona i stagingmiljön. Kör kommandona i ordning. Kör också det som `identitet.sh` skriver ut innan du lägger in `SEED_PASSWORD`, eftersom det skapar miljön `azure-staging` i GitHub:

```sh
az login
REPO=<ägare>/<repo> RG=<resursgrupp> SHA=<hashvärdet> ./infra/azure/skapa-staging.sh
REPO=<ägare>/<repo> RG=<resursgrupp> ./infra/azure/identitet.sh
gh secret set SEED_PASSWORD --env azure-staging --repo <ägare>/<repo>
REPO=<ägare>/<repo> RG=<resursgrupp> ./infra/azure/skapa-funktion.sh
RG=<resursgrupp> ./infra/azure/cms-till-staging.sh
```

Varje skript beskriver i början av filen vad det kräver, och skriver ut nästa steg när det är klart.

## Struktur

### API (`api/`)

Express + Postgres (Drizzle) + MongoDB + GraphQL (graphql-yoga).

### Client (`client/`)

Vue 3 + Vue Router + Vite. I Docker serveras bygget av nginx, se `client/nginx`.

### Functions (`functions/`)

Azure Function som behandlar bilderna med `sharp`. API:et skickar bilderna dit.

### Shared (`shared/`)

Kod som delas mellan delarna.

## Miljövariabler

Projektets rot, `api/` och `client/` har var sin `.env`-fil som inte ska läggas in i repot.

Kopiera `.env.example` enligt nedan:

```sh
cp .env.example .env
cp api/.env.example api/.env
cp client/.env.example client/.env
```

Vilka filer du behöver beror på hur du kör Utpost:

- Allt i Docker: bara `.env` i roten
- Bara databaserna i Docker: alla tre, eftersom `npm run dev` läser `api/.env` och `client/.env`

### `.env` i roten

Docker Compose läser den. Både databaserna och API-containern använder miljövariablerna.

#### `POSTGRES_USER`, `POSTGRES_PASSWORD` och `POSTGRES_DB`

Användare, lösenord och databasnamn för Postgres.

#### `MONGO_USER`, `MONGO_PASSWORD` och `MONGO_DB`

Användare, lösenord och databasnamn för MongoDB.

#### `JWT_SECRET`

- Samma sak som i `api/.env`, men för API-containern
- Lokalt: `a-long-random-string`

#### `IMAGE_FUNCTION_KEY`

- Nyckeln till bildfunktionen, för API-containern
- Valfri, tom som standard

#### `CONTENTFUL_SPACE_ID`, `CONTENTFUL_DELIVERY_TOKEN` och `CONTENTFUL_PREVIEW_TOKEN`

- Samma sak som i `api/.env`, men för API-containern
- Valfria, tomma som standard

#### `CMS_CACHE_SECONDS` och `CMS_WEBHOOK_SECRET`

- Samma sak som i `api/.env`, men för API-containern
- Valfria, standard `60` sekunder respektive tom

#### `CONTENTFUL_MANAGEMENT_TOKEN`

- Nyckeln som `npm run cms:setup` och `npm run cms:migrate-guides` använder för att skriva till Contentful
- Krävs av skripten, men API:et läser den inte

Kör du API:et utanför Docker måste miljövariablerna för Postgres och MongoDB stämma med `POSTGRES_URL` och `MONGODB_URL` i `api/.env`.

Kör du allt i Docker behöver du inte tänka på det. Då bygger Compose båda adresserna åt dig, med `postgres` och `mongo` som värdnamn.

Databaserna läser användare och lösenord första gången dom startar. Ändrar du värdena i `.env` behöver du:

- Köra `npm run docker:reset`
- Köra `npm run docker:up`

### `api/.env`

#### `POSTGRES_URL` (krävs)

Anslutning till Postgres.

#### `MONGODB_URL` (krävs)

Anslutning till MongoDB.

#### `JWT_SECRET` (krävs)

- Lång slumpad sträng som signerar inloggningar
- Skapa med `node -p "require('crypto').randomBytes(32).toString('hex')"`

#### `PORT`

- Valfri, standard `4000`

#### `NODE_ENV`

Hastighetsbegränsningen (en gräns för hur många anrop en klient får göra under en viss tid) är på som standard.

- Valfri, standard `production`
- `development` och `test` stänger av hastighetsbegränsningen
- `api/.env.example` sätter den till `development`. Compose sätter den inte, så begränsningen är på i containern

#### `TRUST_PROXY_HOPS`

Antalet proxyservrar (servrar som skickar anropen vidare) framför API:et. Varje proxy lägger till IP-adressen som anropet kom från sist i headern `X-Forwarded-For`, och API:et räknar bakifrån för att hitta besökarens adress. En adress som besökaren själv anger i headern ger alltså ingen ytterligare kvot för hastighetsbegränsningen.

- Valfri, standard `2`
- Compose sätter den till `1`, eftersom bara nginx ligger framför API:et
- Azure sätter den inte, så där gäller standardvärdet

#### `UPLOAD_DIR`

- Valfri, standard `./uploads`
- Mappen där uppladdade filer ska sparas
- Compose och Azure sätter den till `/data/uploads`

#### `IMAGE_FUNCTION_URL`

- Valfri, standard tom
- Adressen till bildfunktionen. Lokalt: `http://localhost:7071/api/process-image`
- Utan den får uppladdningen HTTP-statuskod 502

#### `IMAGE_FUNCTION_KEY`

- Valfri, standard tom
- Skickas i headern `x-functions-key`. I Azure är den en hemlighet

#### `CONTENTFUL_SPACE_ID`

Contentful levererar notiser och guidetexter till API:et.

- Valfri, standard tom
- Utan den och `CONTENTFUL_DELIVERY_TOKEN` är CMS:et avstängt, och API:et svarar med tomma listor

#### `CONTENTFUL_DELIVERY_TOKEN`

- Valfri, standard tom
- Nyckeln för publicerat innehåll

#### `CONTENTFUL_PREVIEW_TOKEN`

- Valfri, standard tom
- Nyckeln för utkast, som redaktörer ser när dom förhandsgranskar notiser

#### `CONTENTFUL_ENVIRONMENT`

- Valfri, standard `master`
- Miljön i Contentful som API:et hämtar innehållet från
- Compose skickar inte vidare den, så i Docker är den alltid `master`

#### `CMS_CACHE_SECONDS`

- Valfri, standard `60` sekunder
- API:et hämtar innehållet högst så ofta och svarar ur minnet mellan hämtningarna, eftersom Contentfuls gratisnivå har ett tak för antalet anrop per månad

#### `CMS_WEBHOOK_SECRET`

- Valfri, standard tom
- Contentful skickar den i headern `x-utpost-webhook-secret` när en post publiceras, och då töms cachen
- Är den tom svarar webhooken alltid med HTTP-statuskod 401

#### `SEED_ON_START`

- Valfri, `1` fyller en tom databas med testdata vid start (`src/db/prepare.ts`)
- Compose sätter den till `1`

#### `SEED_PASSWORD`

- Valfri, standard `hemligt123`
- Lösenordet som alla testkonton får när databasen fylls med testdata
- I Azure sätter pipelinen den från hemligheten `SEED_PASSWORD`, se [Var hemligheterna finns](#var-hemligheterna-finns)

#### `GIT_SHA`

- Valfri, standard `dev`
- Sätts vid bygget med `--build-arg`, inte i en `.env`
- Visas som `sha` i `/api/health`

API:et startar inte om `POSTGRES_URL`, `MONGODB_URL` eller `JWT_SECRET` saknas.

### `client/.env`

#### `API_PROXY_TARGET`

- Adressen dit Vite skickar anropen till API:et
- Lokalt: `http://localhost:4000` (utan `/api`)

Starta om Vite efter att du har ändrat en `.env`-fil.

### `client`-containern

#### `API_UPSTREAM`

- Adress till API:et för nginx, utan `http://`
- Lokalt (compose): `api:4000`
- Azure: `localhost:4000`
- Valfri, standard `api:4000`

nginx fyller i `${API_UPSTREAM}` i `client/nginx/default.conf.template` när containern startar. Kontrollera med `docker compose exec client cat /etc/nginx/conf.d/default.conf`.

## Var hemligheterna finns

Hemligheterna läggs aldrig in i repot. Dom finns på tre ställen. GitHub visar inte en hemlighet igen efter att den har sparats, så den som lade in den behöver spara värdet på annat håll.

### Lokalt

Hemligheterna ligger i dina `.env`-filer. Kopiera `.env.example`, så räcker exempelvärdena för att köra allt lokalt. CMS:et är avstängt tills du lägger in nycklar från Contentful.

### Azure

- `jwt-secret`, `postgres-url`, `mongodb-url` och `db-password` är hemligheter i Container Apps. `infra/azure/skapa-staging.sh` skapar värdena med `openssl rand`, och dom skrivs aldrig till någon fil
- Vi har konfigurerat `contentful-delivery-token`, `contentful-preview-token` och `cms-webhook-secret` som hemligheter i Container Apps. Skriptet `infra/azure/cms-till-staging.sh` läser nycklarna direkt ur din `.env` och lägger in dem i stagingmiljön
- Nyckeln till bildfunktionen visas bara en gång när `infra/azure/skapa-funktion.sh` skapar funktionen

### GitHub

Miljön `azure-staging` har variablerna `AZURE_CLIENT_ID`, `AZURE_TENANT_ID`, `AZURE_SUBSCRIPTION_ID`, `AZURE_APP`, `AZURE_URL` och `AZURE_FUNCTION_APP`. Hemligheterna är `AZURE_RG` och `SEED_PASSWORD`.

## Dokumentation

Allt ligger i `docs/`.

### Så fungerar det

#### Pipeline

[pipeline.md](docs/pipeline.md) beskriver jobben i CI och driftsättningen till Azure.

#### Backend

[backend.md](docs/backend.md) beskriver API:ets mappar, lager och regler för indata.

#### Säkerhet

[security.md](docs/security.md) går igenom hotbilden, OWASP och skanningen i pipelinen.

#### Teststrategi

[testing.md](docs/testing.md) är vår teststrategi.

### Mätningar och AI

#### Prestanda

[performance.md](docs/performance.md) har mätningarna med Lighthouse.

#### AI i pipelinen

[ai-in-pipeline.md](docs/ai-in-pipeline.md) beskriver hur vi använder AI i granskningen.

### Beslut om innehåll och data

#### Databas

[databas.md](docs/decisions/databas.md) förklarar valet av Postgres och MongoDB.

#### API-stil

[api-stil.md](docs/decisions/api-stil.md) förklarar valet mellan REST och GraphQL.

#### CMS

[cms.md](docs/decisions/cms.md) beskriver vad som bor i Contentful.

#### Rendering

[rendering.md](docs/decisions/rendering.md) anger var guider och turer renderas.

### Beslut om drift

#### Hosting

[hosting.md](docs/decisions/hosting.md) förklarar var Utpost körs i molnet.

#### Serverless

[serverless.md](docs/decisions/serverless.md) beskriver bildfunktionen.

### Läget vid `M12`

#### Skulder

[debt.md](docs/debt.md) listar skulderna vi ärvde och status för var och en.

#### Kända brister

[known-issues.md](docs/known-issues.md) listar kända brister och varför dom inte stoppar `v1.0`.

#### Rapport

[rapport.md](docs/rapport.md) är rapporten om arbetet.

## Kommandon

```sh
npm run lint
npm run lint:md
npm run lint:spelling
npm run typecheck
npm test
npm run test:api
npm --prefix functions test
npm run build
```

CI kör samma kontroller på varje PR och vid push till `main`. Se [pipeline](docs/pipeline.md).

### Var testerna ligger

- Klientens tester ligger i `client/tests` och körs med `npm run test:client`
- API:ets tester ligger i `api/tests` och körs med `npm run test:api`. Dom kräver att databaserna är igång, fyllda med testdata och migrerade
- Bildfunktionens tester ligger i `functions/src` och körs med `npm --prefix functions test`

Regler för testerna finns i [teststrategin](docs/testing.md).

## Containeravbildningar i CI

CI bygger en containeravbildning för `api` och `client` när jobbet SlopChecker2000 är grönt.

- Vid en PR bygger CI bara containeravbildningarna (dom publiceras inte)
- Vid push till `main` publiceras dom i GitHub Container Registry som `ghcr.io/<ägare>/<repo>-api` och `-client`
- Varje containeravbildning får taggarna `latest` och `sha-` följt av commitens hashvärde
- Databaserna ingår inte (dom körs separat)
- Publicera aldrig avbildningar från din egen dator

## Branchstrategi

### Trunk-based

Vi kör "trunk-based" med följande motivering:

- Färre mergekonflikter
- Enklare i små team
- Bättre koll på kodbasen

## Arbetsöverenskommelse

- Skicka upp koden ofta, men lite i taget
- Minst en som godkänner varje PR
- Bra, städad kod
- Kontakt sker på Discord
- Alla behöver våga be om hjälp
- Vi hjälps åt att motivera teamet och hör av oss till varandra
- Vi andas luft
