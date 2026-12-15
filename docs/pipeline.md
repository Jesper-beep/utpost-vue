---
title: "Pipeline"
description: "Så går kod från pull request till staging: jobben i CI, vad varje steg fångar, deployen till Azure och reglerna på main."
created: "2026-09-29"
published_date: "-"
last_modified_date: "2026-12-15"
version: "4"
---

## Flöde

```mermaid
flowchart LR
  B[branch + commit] --> PR[pull request]
  PR --> CI[CI: kvalitet på ubuntu, macos, windows och integration på ubuntu]
  CI --> S{gröna?}
  S -->|ja| G{godkänd + uppdaterad mot main?}
  S -->|nej| F[fixa, pusha igen]
  F --> PR
  G -->|ja| M[merge till main]
  G -->|nej| F
  M --> D[Deploy till Azure staging: byt avbildning till commitens sha, vänta på /api/health, röktesta]
  D --> ST[staging kör den mergade committen]
  M --> DF[Deploy till Azure Functions: bygg funktionen, publicera, röktesta]
  DF --> FN[bildfunktionen kör den mergade committen]
```

## Uppdatering 15 december 2026

- CI har sju jobb. Det sjunde, Prestanda, mäter appen med Lighthouse CI (`npm run performance`) och hindrar varken bygget av avbildningarna eller driftsättningen, se [performance.md](performance.md)
- Integrationstester startar Postgres och MongoDB med `docker compose up -d --wait postgres mongo`, inte som `services`
- Stegen under [Steg och tider](#steg-och-tider) saknar `npm run test:scripts` och bildfunktionens installation och tester. `npm run lint:spelling` kontrollerar även .ts och .vue, och `npm run test:client` kör 19 testfiler

## Jobb

CI har sex jobb i `.github/workflows/ci.yml`.

- SlopChecker2000: lint, typkontroll, tester (även bildfunktionens) och bygge av klienten. Körs på ubuntu, macos och windows
- Säkerhet: kör `npm audit`, Trivy och ZAP mot repot, avbildningarna och webbplatsen medan den kör. Körs på ubuntu, se [säkerhetsdokumentet](security.md#skanning-i-pipelinen)
- Integrationstester: kör API:ets integrationstester mot riktiga databaser. Körs på ubuntu
- Docker-avbildningar: bygger avbildningarna för api och client. Körs på ubuntu och väntar på SlopChecker2000
- Deploy till Azure staging: byter avbildning på api och client i Azure Container Apps. Körs på ubuntu, bara vid push till main, och väntar på Docker-avbildningar och Integrationstester
- Deploy till Azure Functions: bygger och publicerar bildfunktionen i Azure Functions. Körs på ubuntu, bara vid push till main, och väntar på SlopChecker2000

Säkerhet och Integrationstester är oberoende av SlopChecker2000, så de tre körs samtidigt.

## Steg och tider

Stegen i SlopChecker2000. Tid per steg och operativsystem i sekunder.

- Ubuntu: 25 sekunder
- macOS: 26 sekunder
- Windows: 49 sekunder

### `npm ci`

Fångar package-lock.json som inte stämmer med package.json.

Före M6, med React-klienten i `web/`:

- Tid på ubuntu: 10 sekunder
- Tid på macos: 11 sekunder
- Tid på windows: 19 sekunder

Efter M6, när `web/` var borttagen:

- Tid på ubuntu: 9 sekunder
- Tid på macos: 11 sekunder
- Tid på windows: 18 sekunder

Skillnaden är liten. I M6 behövde bara vyn Profil portas från `web/` till `client/`, och de andra vyerna fanns redan i Vue.

### `biome ci`

Fångar lintfel, varningar, felformatering, osorterat.

- Tid på ubuntu: 1 sekund
- Tid på macos: 1 sekund
- Tid på windows: 1 sekund

### `npm run lint:md`

Fångar trasig markdown i dokumenten.

- Tid på ubuntu: 0 sekunder
- Tid på macos: 1 sekund
- Tid på windows: 1 sekund

### `npm run lint:spelling`

Fångar stavfel i .js, .jsx och .md.

- Tid på ubuntu: 2 sekunder
- Tid på macos: 2 sekunder
- Tid på windows: 4 sekunder

### `npm run typecheck`

Kör först codegen, som genererar klientens typer ur `api/src/graphql/schema.ts`. Fångar typfel i api och klient, och frågor som använder ett fält som inte finns i schemat.

### `npm run test:client`

Fångar att testerna körs (ett röktest än så länge).

- Tid på ubuntu: 2 sekunder
- Tid på macos: 1 sekund
- Tid på windows: 2 sekunder

### `npm run build`

Fångar fel som bara syns när klienten byggs.

- Tid på ubuntu: 0 sekunder
- Tid på macos: 1 sekund
- Tid på windows: 2 sekunder

## Integrationsjobbet

Jobbet kör API:ets integrationstester mot riktiga databaser.

- Postgres 18 och MongoDB 8.2 startas som `services`, med hälsokontroll
- Adresserna och `JWT_SECRET` sätts som miljövariabler. Hemligheten gäller bara CI

### `npm run seed`

Fyller Postgres med testdata.

### `npm run migrate:logs`

Flyttar turloggarna till MongoDB och kontrollerar antalet dokument och mätpunkter mot Postgres. Fångar en migrering som tappar data.

### `npm run test:api`

Fångar N+1 i turlistan och saknat inloggningskrav för `createTour`. Se [testing.md](testing.md).

#### Uppdatering 20 november 2026

Vi har tagit bort mutationen `createTour` och testerna för den. `test:api` kontrollerar inte längre inloggningskravet för `createTour`.

## Deploy

Jobbet säger åt Container Apps att köra de avbildningar som jobbet Docker-avbildningar redan byggt, med taggen `sha-` och commitens sju första tecken.

Fångar fel som bara syns när avbildningarna kör i Azure, till exempel en nginx-mall som inte renderas.

- Loggar in i Azure med OIDC. Inga lösenord i GitHub, bara id:n som variabler på miljön `azure-staging`. Resursgruppens namn är en secret, så att det inte syns i loggen
- Byter avbildning på `api` och `client`. Det ger två revisioner per deploy
- Väntar tills `/api/health` svarar med commitens hela sha och sista revisionen är klar
- Röktestar `/graphql` genom nginx, med ett anrop som kräver data ur databasen

Att kommandot gick igenom betyder bara att Azure tog emot beställningen, därför väntar jobbet på rätt sha.

- Tid på main: 102 sekunder första gången och 86 sekunder andra gången
- Första revisionen, från `skapa-staging.sh`: `utpost-staging--gseomay`
- Första deployen: `utpost-staging--sha-1cccc22-api` (api byts först) och `utpost-staging--sha-1cccc22` (client byts sist)
- Andra deployen, efter merge av PR 65: `utpost-staging--sha-7c13c74-api` och `utpost-staging--sha-7c13c74`

### Uppdatering 14 december 2026

Deploy sätter nu också lösenordet för testkontona. Jobbet läser hemligheten `SEED_PASSWORD` på miljön `azure-staging` och skickar den till `api` som en miljövariabel (ett värde som programmet läser vid start) med `--set-env-vars`. Saknas hemligheten stoppar jobbet innan något ändras i Azure.

Det ändrar två ställen ovan:

- Jobblistan säger att jobbet byter avbildning på `api` och `client`. Det sätter också `SEED_PASSWORD` på `api`
- Listan under Deploy säger "Inga lösenord i GitHub". `SEED_PASSWORD` är ett lösenord som ligger som hemlighet

## Deploy av funktionen

Jobbet publicerar bildfunktionen i `functions/` till Azure Functions. Det är ett eget jobb, eftersom funktionen publiceras som kod. Deploy till Azure staging byter avbildningar.

Fångar fel som bara syns när koden kör i Azure, till exempel att `sharp` saknar binärerna för Linux.

- Bygger funktionen med `esbuild` och installerar bara de beroenden som körs i Azure (`npm ci --omit=dev`), på ubuntu
- Loggar in i Azure med samma OIDC-identitet som Deploy till Azure staging
- Publicerar paketet med `Azure/functions-action`. Funktionens namn ligger i variabeln `AZURE_FUNCTION_APP` på miljön `azure-staging`
- Röktestar funktionen med data som inte är en bild. Svaret ska vara 400. Då vet vi att koden kör och att nyckeln fungerar. Nyckeln hämtas med `az` i jobbet och maskeras i loggen

Att en riktig bild går att behandla i Azure prövas med en uppladdning efter merge.

## Klientens avbildning

Klienten byggs i två steg. Det första (`node:24-slim`) installerar paketen och bygger. Det andra (nginx) får bara med de färdiga filerna i `dist/`. Node och `node_modules` stannar kvar i första steget och följer inte med.

- Före, ett steg med `vite preview`: 410 MB
- Efter, två steg med nginx: 19,2 MB

Måttet är kolumnen DISK USAGE i `docker image ls`. Avbildningen "före" är den från `af6c6c1`, innan nginx lades till.

### Mät själv

Kommandona bygger klientens avbildning och visar storleken.

In:

```sh
docker compose build client
docker image ls utpost-client
```

## Regler på main

- PR krävs, minst en godkännare och "gröna checks" från alla tre operativsystemen och från Integrationstester
- Branchen måste vara uppdaterad mot main innan merge
- Reglerna gäller även admins
- Deploy till Azure staging och Deploy till Azure Functions är inte status checks. De körs efter merge, på main, och hoppas över på en PR. Blir en av dem röd är main ändå korrekt, men staging eller funktionen uppdaterades inte

## Kommandon

```sh
npm run lint:code
npm run lint:md
npm run lint:spelling
npm run typecheck
npm run test:client
npm run build
```

Integrationstesterna kräver att databaserna är igång, seedade och migrerade. Se [README](../README.md).

```sh
npm run seed
npm run migrate:logs
npm run test:api
```
