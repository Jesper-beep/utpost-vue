# Gemensamma punkter

## Arkitekturen

### Vad

Webbläsaren kommunicerar med `client` (nginx och Vue), som skickar API-anrop vidare till `api` (Express och GraphQL).

API:et använder Postgres, MongoDB och Contentful för att hämta och spara information. När någon laddar upp en bild skickar API:et den vidare till Azure Function `process-image` för bearbetning.

GitHub Actions bygger containeravbildningarna, driftsätter dem i Azure och publicerar bildfunktionen.

### Var delarna körs

Lokalt använder vi Docker Compose för att köra klienten, API:et och databaserna.

I Azure körs klienten, API:et och databaserna som containrar i Azure Container Apps. Containrarna delar `localhost` och kan därför kommunicera med varandra utan att exponera alla tjänster utåt. Bara klienten är åtkomlig utifrån.

Bildfunktionen körs separat som en Azure Function. Contentful är också en separat tjänst som ligger utanför vårt repo.

### Priset vi betalar

Azure stänger av appen när ingen använder den. Efter en längre paus kan det första anropet därför ta ungefär en minut.

Databaserna och mappen för uppladdade bilder saknar beständig lagring (lagring som överlever en omstart). Det innebär att allt som besökare har skapat, till exempel konton, turer och bilder, försvinner när appen startar om.

Efter en omstart fyller vi databaserna med testdata igen.

### Flödesschema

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

## Du blir utloggad när du laddar om sidan

### Vad

När du loggar in får du en token (ett bevis på att du har loggat in). Klienten sparar token endast i minnet, i `client/src/lib/token.ts`.

Om du laddar om sidan försvinner token. Du måste därför logga in på nytt.

### Varför vi släpper `v1.0` med den

Att spara token i minnet är säkrare än att använda `localStorage`, eftersom JavaScript på sidan kan läsa innehållet i `localStorage`.

En token som bara finns i minnet försvinner när sidan laddas om och är därför mindre exponerad. Det ger däremot inget fullständigt skydd mot exempelvis XSS-attacker.

Inloggningen fungerar som den ska. Den enda märkbara konsekvensen är att du måste logga in igen efter att ha laddat om sidan.

Vi bedömer därför inte att problemet hindrar oss från att släppa `v1.0`. Du hittar det dokumenterat i [known-issues.md](../known-issues.md#du-blir-utloggad-när-du-laddar-om-sidan).

### Nästa steg

Vi vill ersätta den nuvarande lösningen med en refresh-token (en token som används för att få en ny inloggningstoken när den gamla har gått ut), lagrad i en `httpOnly`-cookie som JavaScript på sidan inte kan läsa.

Då behöver vi också:

- Skydda API:et mot CSRF (att en annan webbplats får webbläsaren att skicka anrop i användarens namn)
- Se till att både REST och GraphQL kan läsa och verifiera token från cookien
