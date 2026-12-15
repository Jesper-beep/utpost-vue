---
title: "Redovisning av Utpost"
description: "Ett samlat underlag med körschema, checklista och backup inför redovisningen av Utpost fredagen den 18 december 2026."
created: "2026-12-15"
published_date: "2026-12-15"
last_modified_date: "2026-12-15"
version: "1"
---

## Körschema

1. [Jesper: Skuld 18 (skapa konto)](#1-jesper-skuld-18-skapa-konto)
2. [Gemensam: Arkitekturen](#2-gemensam-arkitekturen)
3. [Adam: En guide från Contentful](#3-adam-en-guide-från-contentful)
4. [Jesper: Tur inloggad och utloggad](#4-jesper-tur-inloggad-och-utloggad)
5. [Johan: Bilduppladdning](#5-johan-bilduppladdning)
6. [Adam: AI i pipelinen](#6-adam-ai-i-pipelinen)
7. [Gemensam: Utloggad vid omladdning](#7-gemensam-utloggad-vid-omladdning)

## Presentation av Utpost

- Webbadress: [Utpost](https://utpost-staging.yellowisland-a04de7fc.swedencentral.azurecontainerapps.io/)
- Version: `v1.0` (sha: placeholder..)
- Plats i ordningen: Fylls i senare
- Tid (totalt 20 minuter):
    - Presentation: tolv minuter
    - Individuella följdfrågor: åtta minuter

## Moment

### 1. Jesper: Skuld 18 (skapa konto)

[Skuld 18: skapa konto på webbplatsen](jesper.md#skuld-18-skapa-konto-på-webbplatsen), en skuld från [debt.md](../debt.md) som nu är "betald".

#### Backup

[Film: skapa konto](assets/skapa-konto/skapa-konto.mp4)

### 2. Gemensam: Arkitekturen

[Skiss över arkitekturen](gemensam.md#arkitekturen)

#### Backup

- [Skärmdump: arkitekturen](assets/utpost-diagram/utpost-diagram.jpg)
- [Flödesschemat](gemensam.md#flödesschema)

### 3. Adam: En guide från Contentful

[En guide från Contentful](adam.md#en-guide-från-contentful), berätta om webhook.

#### Backup

- [Skärmdump: guiden i Contentful](assets/guide-i-contentful/stora-bjornleden-39-contentful.jpg)
- [Skärmdump: guidesidan](assets/guide-i-contentful/stora-bjornleden-39-guidesida.jpg)
- [Skärmdump: startsidan](assets/guide-i-contentful/stora-bjornleden-39-startsidan.jpg)

### 4. Jesper: Tur inloggad och utloggad

[Hur en tur ser ut i inloggat och utloggat läge](jesper.md#hur-en-tur-ser-ut-med-och-utan-inloggning)

#### Backup

- [Skärmdump: tur utloggad](assets/tur-inloggad-utloggad/tur-utloggad.jpg)
- [Skärmdump: tur inloggad](assets/tur-inloggad-utloggad/tur-inloggad.jpg)

### 5. Johan: Bilduppladdning

[Hur bilduppladdning fungerar](johan.md#hur-bilduppladdning-fungerar)

#### Backup

[Film: ladda upp bild](assets/ladda-upp-bild/ladda-upp-bild.mp4)

### 6. Adam: AI i pipelinen

[AI i vår pipeline](adam.md#ai-i-pipeline)

#### Backup

- [Skärmdump: AI-granskningen i pull requesten](assets/ai-granskning/ai-granskning-pr.jpg)
- [Skärmdump: AI-granskningen i pipelinen](assets/ai-granskning/ai-granskning-pipeline.jpg)
- [Beslutsdokumentet](../decisions/ai-granskning.md)

### 7. Gemensam: Utloggad vid omladdning

[Du blir utloggad när du laddar om sidan](gemensam.md#du-blir-utloggad-när-du-laddar-om-sidan), och varför det inte är kritiskt.

#### Backup

- [Film: utloggad vid omladdning](assets/utloggad-vid-omladdning/utloggad-vid-omladdning.mp4)
- [known-issues.md](../known-issues.md#du-blir-utloggad-när-du-laddar-om-sidan)

## Före start

Gå igenom och gör följande ungefär fem minuter innan det är vår tur att gå upp:

1. Öppna [Utpost i webbläsaren](https://utpost-staging.yellowisland-a04de7fc.swedencentral.azurecontainerapps.io/)
2. Kontrollera att API:et svarar och visar sha:n för `v1.0`, med `curl -f https://utpost-staging.yellowisland-a04de7fc.swedencentral.azurecontainerapps.io/api/health`
3. Se till att alla tre i gruppen har en lokal backup av både bilder och filmer
4. Se till att alla tre i gruppen har sin dator tillgänglig med sin del av presentationen

## Om något går fel

### Molnet svarar inte

Om vår publika version av Utpost inte fungerar, kör vi den i stället lokalt (eller så visar vi bara våra bilder och filmer):

#### Starta Utpost i Docker

```sh
npm run docker:up:no-cache
```

Guidens text från Contentful syns bara om `CONTENTFUL_SPACE_ID` och `CONTENTFUL_DELIVERY_TOKEN` finns i `.env` i roten.

#### Starta bildfunktionen lokalt

Bilduppladdningen fungerar bara om den lokala ersättningen för bildfunktionen körs. Ersättningen använder `sharp` från `functions/`, så installera bildfunktionens beroenden först. Starta den sedan i en egen terminal.

```sh
npm --prefix functions install
node scripts/lokal-funktion.mjs
```

#### Assets-mappen

Här finns bilder och filmer från Utpost sorterade efter kategori.

### Inloggningen fungerar inte

Samma procedur som ovan, vi kör lokalt och visar det material vi har under `assets`.

### Vi ligger efter i tid

Om vi skulle hamna efter stryker vi dessa delar:

- En tur i inloggat och utloggat läge

## Generalrepet tisdag 15 december 2026

- Inför team: Joakim i Grupp 3
- Hur lång det blev: 15 minuter (mål tolv)
- Vad responsen sa: Tydligt, proffsiga bilder och filmer
- Vad vi ändrade i körschemat: Vi tajtade till vissa sektioner och skrev om sådant som inte flöt på så bra
- Backup testad: Ja
