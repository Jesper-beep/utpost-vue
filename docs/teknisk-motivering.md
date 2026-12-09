---
title: "Teknisk motivering: Prestanda"
description: "Min motivering av prestandabudgeten i pipelinen: varför Lighthouse får stoppa en merge, vilket alternativ jag valde bort och vad kontrollen kostar. Individuell inlämning i kursen."
created: "2026-12-09"
published_date: "2026-12-09"
last_modified_date: "2026-12-09"
version: "1"
---

Jag har valt "prestanda": ett viktigt ämne, som mäter mer än bara hastighet.

Jag ser prestanda-biten som det ultimata webmaster-verktyget, där det i kombination med till exempel Google Search Console kan skapa en bra bild över hur en webbplats mår och hur användarna upplever den.

Core Web Vitals (i kombination med Search Console) visar hur faktiska användare upplever en webbplats - och vad som inte fungerar (och måste åtgärdas).

## Beslut

Vår performance-check i CI-flödet får stoppa en merge när någon av de sju sidorna vi mäter får en median av tre mätningar under 0,9 i kategorin prestanda eller i något av de fem mätvärdena: First Contentful Paint, Largest Contentful Paint, Cumulative Layout Shift, Total Blocking Time och Speed Index - det är vår "prestanda-budget".

Vi har satt det som tröskel, dels för att det är ett kvitto på att webbplatsen troligen presterar bra och för att det är mätbart, kvantifierbart samt kan användas som underlagt mot ledningsgrupper och andra beslutsfattare.

Det kan dessutom användas för att bestämma och planera hur man ska lägga upp arbetet med att lösa problem och betyg under prestandabudgeten.

## Vad den stoppar och vad den släpper igenom

Det gäller att inte ha för höga krav på sin webbplats. De ska snarare vara realistiska och anpassade efter vilka besökarna är och hur de surfar.

Vi valde "error" på prestanda och de fem mätvärdena, eftersom prestanda är den kontroll som ingår i uppgiften. Vi ville ändå mäta och följa de andra kategorierna, så tillgänglighet, bästa praxis och SEO fick "warn". Då syns poängen utan att pipelinen stoppar. SEO fick dessutom "warn" för att detta är ett skolprojekt och inte produktion. Vi visste att poängen skulle bli låg, eftersom vi inte indexerar några sidor.

### Två körningar

Vår pipeline blev röd på kontrollen `performance` och sedan grön vid en omkörning. Lighthouse mätte tre gånger och fick poängen 0,61, 0,83 och 0,99 i kategorin performance. Värdet som kontrollen jämförde var 0,83, och det är under tröskeln `minScore` på 0,9. Därför stoppade kontrollen en merge.

Vi ändrade ingenting mellan körningarna. Vid omkörningen blev den grön.

#### Körning när performance blev rött

- [Körning 48066072166, försök 1](https://github.com/Jesper-beep/utpost-vue/actions/runs/48066072166/attempts/1)

#### Körning när performance blev grönt

- [Körning 48066072166, omkörningen](https://github.com/Jesper-beep/utpost-vue/actions/runs/48066072166)

### Ett exempel på något kontrollen inte ser

Lighthouse kan inte interagera med sidan så som en användare gör. Den kan inte få en "känsla" för hur en webbplats presterar och fungerar.

Här hade man förmodligen behövt ge en AI-modell kontroll över en webbläsare. Samtidigt hade inte det varit genuint heller.

Ett bra exempel skulle kunna vara webbplatsens layout, designval med mera - sådant som kan vara korrekt rent tekniskt, men som kan se "fult" ut eller vara svåranvänt.

## Alternativet vi valde bort

Vi hade kunnat sätta "warn" på prestanda, precis som vi gjorde på tillgänglighet, bästa praxis och SEO. Lighthouse hade då fortfarande mätt och visat poängen, men pipelinen hade blivit grön även när en sida låg under 0,9.

Det valde vi bort. En varning går att missa, och då säger budgeten ingenting om hur webbplatsen mår. Vi vill ha ett kvitto på att webbplatsen presterar bra, och ett kvitto måste kunna bli rött. Därför får prestanda stoppa en merge.

## Priset

En prestandakoll tar mycket tid. Även om Utpost idag är en liten webbplats gör varje check tre gånger.

Vi kontrollerar dessutom bara en guide och en tur, eftersom de ser likadana ut.

Mätningarna varierar. Med samma kod fick Lighthouse poängen 0,61, 0,83 och 0,99. Därför kan en körning bli röd utan att något är fel, och då måste någon läsa felet och köra om.

För mig personligen, gör det inget att detta drar ut på tiden, då kvittot på en "högpresterande" webbplats väger tyngre.

## Vad som hade fått mig att byta

Om Utpost växer avsevärt tar det lång tid att mäta. Vår check ligger idag på nästan fem minuter för ett fåtal sidor, och tar den mer än 15 minuter byter jag.

Då hade jag mätt färre sidor och kört färre mätningar per sida. Det som checken då missar hade jag velat täcka med mer manuell testning. Jag hade också velat prova att testa med Playwright (ett verktyg som styr en webbläsare) eller med en AI-modell via MCP (Model Context Protocol, ett sätt att ge en AI-modell tillgång till verktyg).

Risken är att checken med färre sidor och färre mätningar inte ser det den skulle fånga.

## Dokumentationen jag läste

Jag har använt mig av Googles egna dokumentation, dels som underlag men även som inspiration för att sätta riktlinjer för Utpost.

- [Lighthouse Docs](https://developer.chrome.com/docs/lighthouse)
- [Google Search Central](https://developers.google.com/search/docs)
- [Googles Utvecklarblogg](https://web.dev/)
