---
title: "AI i pipelinen"
description: "Hur vi använder AI i vår utvecklingsprocess - från granskning av pull requests till vilka regler vi sätter upp och hur vi utvärderar resultatet."
created: "2026-12-07"
published_date: "2026-12-07"
last_modified_date: "2026-12-15"
version: "2"
---

## Storlek och kostnad

Ord och tokens (bitar av text som modellen räknar i) nedan gäller systemprompten, det vill säga instruktionerna som skriptet skickar till modellen före diffen (ändringarna i en pull request), loggen eller koden. Priset för `claude-opus-5-5` är 4 USD (41,28 SEK) per miljon tokens in och 20 USD (206,40 SEK) per miljon tokens ut, där modellens tänkande räknas som tokens ut. Det högsta priset per körning gäller full indata och ett fullt svar, så de flesta körningar kostar mycket mindre.

Kronbeloppen bygger på kursen 1 USD = 10,32 SEK från den 7 december 2026.

### `ai-review`

#### Systemprompt

Systemprompten är 1 198 ord, cirka 2 000 - 2 500 tokens

#### Högsta pris per körning

Cirka 0,41 USD (4,23 SEK), varav 0,01 USD (0,10 SEK) för systemprompten, 0,08 USD (0,83 SEK) för en diff på 60 000 tecken och 0,32 USD (3,30 SEK) för ett svar på 16 000 tokens

### `ai-explain`

#### Systemprompt

Systemprompten är 828 ord, cirka 1 300 - 1 700 tokens

#### Högsta pris per körning

Cirka 0,41 USD (4,23 SEK), varav 0,01 USD (0,10 SEK) för systemprompten, 0,08 USD (0,83 SEK) för en logg på 60 000 tecken och 0,32 USD (3,30 SEK) för ett svar på 16 000 tokens

### `ai-test`

#### Systemprompt

Systemprompten är 206 ord, eller 343 ord för Vue-komponenter som också får reglerna i `vue.txt`. Det blir cirka 350 - 700 tokens

#### Högsta pris per körning

Cirka 0,34 USD (3,51 SEK) med en källfil på 10 000 tecken. Skriptet skickar hela filen, så en större fil kostar mer.

Kortas svaret av skriver skriptet ingen testfil, men körningen kostar ändå.

## Extra inkluderingar

AI-granskningen ser bara ändringarna i en pull request, inte hela koden. Därför spelar det roll vilka mappar diffen tar med: en ändring utanför dem granskas aldrig.

Från början tog vi bara med `client/src` och `api/src`. Vi har lagt till fyra mappar, eftersom dom innehåller kod som påverkar säkerheten eller användarna.

Vi tar inte med genererade typer (`client/src/gql`) eller tester.

### Tillagda mappar

- `shared/src`: delade typer, indataschema och meddelanden för inloggning
- `functions/src`: Azure Function som tar emot en bild och bearbetar den
- `client/nginx`: nginx-konfigurationen, bland annat headers som `Content-Security-Policy` och `Strict-Transport-Security`
- `client/router`: sidornas rutter och kontrollen av sidor som kräver inloggning

## Vad vi kopplade in

### Tre skript

Skripten ligger i `scripts/ai-checks`. Var och en skickar en sorts text till en språkmodell och skriver svaret som text.

- `ai-review` granskar diffen i en pull request och skriver granskningspunkter
- `ai-explain` förklarar varför en körning i GitHub Actions blev röd, utifrån körningens logg
- `ai-test` skriver Vitest-tester för en fil och sparar dom i filen du anger

### Ett gemensamt anrop

Filen `lib/claude.mjs` gör anropet åt alla tre skripten, med SDK:t (biblioteket från Anthropic för att anropa API:et).

- SDK:t `@anthropic-ai/sdk` ligger i rotens `devDependencies` med fast version, 1.17.0
- Modellen är `claude-opus-5-5`, svaret får högst 16 000 tokens och modellens tänkande är satt till nivån `medium`
- Nyckeln läses ur miljövariabeln `ANTHROPIC_API_KEY` och ligger aldrig i en fil

### Granskning av varje pull request

Bara `ai-review` körs automatiskt. Arbetsflödet (workflow) `.github/workflows/ai-review.yml` kör det på varje pull request. `ai-explain` och `ai-test` kör vi för hand.

- Jobbet heter AI-granskning (förslag) och skriver svaret som en kommentar på den pull request som granskas. Skriptet avslutar alltid med statuskod 0, så modellen kan inte göra jobbet rött, och jobbet ska aldrig vara ett krav i branch protection (grenskydd)
- Diffen innehåller bara vår egen kod, se [Extra inkluderingar](#extra-inkluderingar)
- Jobbet hoppar över utkast och över pull requests från en fork (en kopia av repot hos någon annan). Nyckeln ligger som secret i GitHub och finns bara i steget som anropar modellen

## Vad vi skickar, och till vem

### Vad vi skickar

Varje skript skickar en text till modellen, tillsammans med systemprompten.

- `ai-review` skickar diffen från den pull request som granskas, högst 60 000 tecken. Den innehåller bara kod från mapparna under [Extra inkluderingar](#extra-inkluderingar)
- `ai-explain` skickar de sista 60 000 tecknen av en körnings logg. Skriptet varnar för att köra det på en logg med lösenord eller nycklar
- `ai-test` skickar hela källfilen, och specifikationen om du anger en

### Till vem och vad som händer sedan

Allt går till Anthropic, som driver API:et, med den nyckel som kursen gav teamet. Noll datalagring (zero data retention) kräver ett särskilt avtal med Anthropic, och vi utgår från att vi inte har något. Det här säger Anthropic själva på sina sidor:

- Anthropic raderar inmatning och svar i sina system inom 30 dagar efter att dom togs emot eller skapades
- Anthropic använder som standard inte inmatning och svar från API:et för att träna modeller. Undantagen är återkoppling och felrapporter som vi själva skickar in, och data som vi uttryckligen tillåter att Anthropic använder
- Innehåll som misstänks bryta mot användarreglerna hos Anthropic kan sparas längre, upp till två år

### Källor

Vi läste sidorna den 8 december 2026. Alla tre är på engelska.

- [How long do you store my organization's data](https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data), senast uppdaterad 1 juli 2026
- [Is my data used for model training](https://privacy.claude.com/en/articles/7996868-is-my-data-used-for-model-training), senast uppdaterad 18 augusti 2026
- [API and data retention](https://platform.claude.com/docs/en/manage-claude/api-and-data-retention), dokumentationen för API:et från Anthropic

## Utvärderingen

### Granskningen av PR 82

AI-granskningen kommenterade [PR 82](https://github.com/Jesper-beep/utpost-vue/pull/82) med tre punkter. Vi bedömde varje punkt med tre ord. En träff är rätt och värd att åtgärda. En miss är fel, eller rätt men oviktig. Oavgjord betyder att svaret kräver något som modellen inte kan se, så en människa måste avgöra.

#### Punkt 1: notiserna går inte att pausa (träff)

Granskningen skrev att notiserna byts var åttonde sekund och att bara musen och tangentbordsfokus pausar bytet. Det uppfyller inte kriterium 2.2.2 i WCAG (Web Content Accessibility Guidelines), som kräver att användaren kan pausa innehåll som rör sig automatiskt.

- Punkten stämde med koden. Vi hade lagt till en pausknapp och tagit bort den igen, så luckan var redan känd
- Vi lade tillbaka knappen. Den pausar och startar bytet, och visas bara när det finns fler än en notis
- Vi provade knappen i webbläsaren

#### Punkt 2: texten klipps (oavgjord)

Granskningen skrev att beskrivningen klipps efter två rader och titeln efter en rad på bredare skärmar, så att användaren inte kan läsa resten. Den föreslog att vi tar bort klippningen.

- Klippningen är ett designval, och modellen kunde inte se varför vi gjorde det. Den kunde inte heller veta hur långa texter redaktörerna skriver, så det här är fallet där granskningen inte kunde veta
- Vi provade påståendet om tangentbordet. En länk på en klippt rad går att nå med Tab, men webbläsaren visar den i sin helhet när den får fokus, så den är inte osynlig. Texten runt länken är fortfarande delvis klippt
- Vi ändrar inte komponenten. I stället ska vi lägga till en längdgräns på fältet i CMS:et, så att texten ryms. Gränsen är inte inlagd än

#### Punkt 3: fokus försvinner (miss)

Granskningen skrev att fokus hamnar på `<body>` när användaren stänger den sista notisen, så att en tangentbordsanvändare måste börja om från sidans början. Den föreslog att flytta fokus till `<main>`.

- Det stämde inte för vår sida. Notisfältet ligger överst och följer inte med när sidan rullas, så ingen kan stänga det längre ned på sidan
- Webbläsaren minns var knappen satt, så nästa tryck på Tab går till logotypen. Där ska fokus hamna
- Vi gjorde ingen ändring. Punkten gäller igen om notisfältet blir fast överst (`position: sticky`)

### Vad granskningen kostade

Vi räknade ut kostnaden för PR 82 i stället för att läsa av den i jobbets logg. Siffrorna är en uppskattning, inte uppmätta.

#### Räkningen

- Diffen var 499 rader i fyra filer. Med 30 - 35 tecken per rad blir det 15 000 - 17 000 tecken, under taket på 60 000
- Tokens in är systemprompten (2 000 - 2 500) och diffen (4 500 - 5 500), alltså 6 500 - 8 000. Det kostar cirka 0,03 USD (0,31 SEK)
- Tokens ut är svaret (cirka 1 500) och modellens tänkande, som vi antar är 3 000 - 10 000. Det kostar 0,09 - 0,23 USD (0,93 - 2,37 SEK)
- Totalt blir det 0,12 - 0,26 USD (1,24 - 2,68 SEK), under högsta priset på 0,41 USD

#### När det kostar och när det inte gör det

Varje push till en öppen pull request ger en ny granskning, som kostar lika mycket igen.

En pull request som bara ändrar text utanför "kodmapparna" ger en tom diff. Skriptet svarar då att det inte finns något att granska och anropar inte modellen, så granskningen kostar ingenting. En textändring i `client/src` granskas som all annan kod.

### Vad vi lärde oss av den genererade komponenten

En modell utan kunskap om projektet är ett dåligt val för att skriva en komponent åt det. Det vi beskrev i prompten blev i stort sett rätt, till exempel bytet var åttonde sekund, pausen för mus och tangentbord och hanteringen av minskad rörelse. Resten fick modellen gissa, och vi fick lägga tid på att rätta till gissningarna.

### Modellen kände inte projektet

Modellen såg bara prompten och typerna, så den kunde inte veta hur Utpost är byggt.

- Den skrev egna kopior av typerna och egen kod för att visa texten, trots att `lib/notices.ts` och `RichText` (appens komponent för formaterad text) redan fanns
- Den gjorde länken till guiden till en vanlig länk, som laddar om hela sidan och gör att appen glömmer vilka notiser användaren har stängt
- Koden följde inte projektets regler: den använde `? :`, fysiska CSS-egenskaper som `top` och `max-width` och brytpunkten 30 rem i stället för 48 rem

### Verktygen kunde bara rätta en del

Biome, verktyget som kontrollerar koden, hittade åtta fel. Hälften av dem, till exempel citattecken och ordningen på importer, kunde verktyget rätta automatiskt.

Det viktigaste kunde det däremot inte upptäcka: att modellen saknade kunskap om projektet. Ingen regel varnar för att skapa en egen kopia av en typ eller använda en länk som laddar om hela sidan.

### Ett enda försök räckte inte

Efter det första svaret ändrade vi komponenten i åtta commits, från data och kodregler till layout och ikoner. En del av det hade hänt oavsett hur den första versionen såg ut, eftersom det är svårt att fånga alla visuella detaljer i en prompt.

Men ett enda försök utan granskning längs vägen gav oss något att rätta till i stället för något att bygga vidare på. Det tog extra tid.

### Människan behöver styra arbetet

Vi tror att människor behöver arbeta med AI på ett ansvarsfullt sätt, genom att ta arbetet steg för steg och själva styra riktningen. Då kan språkmodellen bidra med sådant den är bra på, som granskning och tekniska detaljer.

Det märktes också i vårt arbete. Den andra granskningen, med `ponytail-review` (en "skill", eller en färdig prompt från någon annan), hittade ett rutnät där sidhuvudet växte till hela sidans höjd och en paus som kunde fastna på pekskärmar. Vi rättade båda problemen i små commits.

## Vad det säger om att arbeta med AI

Det är lätt att fokusera på hur snabbt AI kan producera kod, men hastigheten säger ganska lite om kvaliteten på resultatet. En lösning kan se färdig ut utan att passa in i projektet, följa våra principer eller lösa det problem vi faktiskt har.

För att få verklig nytta av AI behöver vi därför tänka på mer än själva instruktionen. Modellen behöver rätt sammanhang, tydliga ramar och återkoppling under arbetets gång. Vi behöver också kunna granska det som föreslås och förstå när något verkar rimligt men ändå är fel.

Vi delar upp arbetet så att vi kan upptäcka felaktiga antaganden tidigt, lära oss längs vägen och behålla kontrollen över resultatet.

Målet är att vi ska kunna göra ett bättre jobb tillsammans med AI.

## Våra regler

Vårt projekt har ett antal regler. Dom specifika testreglerna finns som prompt (instruktion) i `scripts/ai-checks/prompts`. Prompten används för att skriva tester för nya och befintliga komponenter.

### När vi litar på granskningen

- Vi läser ändringarna själva innan vi läser granskningen
- En punkt som beror på något modellen inte ser, som ett designval eller hur resten av sidan beter sig, provar vi i webbläsaren innan vi ändrar något
- Håller vi inte med en punkt skriver vi varför i "pull requesten", och teamet avgör
- En människa godkänner alltid en pull request innan den slås ihop med `main`, eftersom jobbet bara kan kommentera

## Den genererade komponenten

Vi valde att bygga om och vidareutveckla "notiskomponenten". Notiserna visades en i taget och byttes automatiskt var åttonde sekund. Användaren kunde pausa bytet och stänga notiser. Hur komponenten ser ut nu står under [Uppdatering 15 december 2026](#uppdatering-15-december-2026).

Komponenten hade olika färger och ikoner beroende på typ av notis.

### Prompten

```text
Skriv en Vue 3-komponent med Composition API och TypeScript (`<script setup lang="ts">`). Filen heter `NoticeBar.vue`.

Komponenten är ett informationsfält högst upp på varje sida på en webbplats för friluftsliv. Den visar notiser från redaktionen, en i taget.

Komponenten får en prop, `notices`, med den här typen:

export interface TextRun {
	text: string;
	bold: boolean;
	italic: boolean;
	href?: string | null;
}

// kind är paragraph, heading-2, heading-3, bullet-item eller number-item. GraphQL har ingen enum med bindestreck, så typen är string.
export interface Block {
	kind: string;
	runs: TextRun[];
}

export interface Notice {
	id: string;
	title: string;
	level: string;
	status: string;
	guideSlug?: string | null;
	body: Block[];
}

Nivån `level` är antingen `info` eller `varning`. Varje nivå har egen färg och egen standardikon.

Beteende:

- Visa en notis i taget
- Byt till nästa notis automatiskt var åttonde sekund
- Det finns en knapp för föregående notis och en för nästa, som chevrons. Efter den sista kommer den första
- Klickar användaren på en av knapparna slutar notiserna att bytas automatiskt, för gott
- Bytet pausar medan muspekaren är över fältet eller fokus finns i fältet, och fortsätter när båda har lämnat fältet
- Har användaren valt minskad rörelse (`prefers-reduced-motion`) byts inte notiserna automatiskt
- Ett kryss stänger den notis som visas. Att stänga en notis stoppar inte bytet. När alla är stängda försvinner fältet
- Finns inga notiser ritas inget alls
- Fältet följer med överst när sidan rullas
- Alla notiser tar lika stor höjd som den högsta, så att sidan inte hoppar när notisen byts
- All synlig text är på svenska

Tillgänglighet:

- Medan notiserna bytas automatiskt är skärmläsarens utrop avstängt (`aria-live="off"`). När bytet har stoppats är det `polite`
- Knapparna går att använda med tangentbord, har synlig fokusmarkering och har svenska namn för skärmläsare
- Ikonerna är bara dekoration

Ge mig hela filen.

```

### Så gjorde vi

Vi skickade prompten till modellen med `curl` och teamets nyckel, utan något annat från repot. Nyckeln låg bara i terminalens miljövariabel och aldrig i en fil.

#### Prompten i en fil

Sparar prompten i en fil utanför repot.

In:

```sh
pbpaste > /tmp/notice-bar-prompt.txt
```

Kontrollerar att filen börjar med "Skriv en Vue 3-komponent" och slutar med "Ge mig hela filen".

In:

```sh
head -n 2 /tmp/notice-bar-prompt.txt && tail -n 2 /tmp/notice-bar-prompt.txt
```

#### Nyckeln

Ber om nyckeln utan att visa den och sparar den i miljövariabeln.

In:

```sh
read -s ANTHROPIC_API_KEY && export ANTHROPIC_API_KEY
```

#### Första körningen

Skickar prompten med plats för 16 000 tokens i svaret och sparar hela svaret.

In:

```sh
jq -n --rawfile prompt /tmp/notice-bar-prompt.txt '{model: "claude-opus-5-5", max_tokens: 16000, messages: [{role: "user", content: $prompt}]}' | curl -s https://api.anthropic.com/v1/messages -H "content-type: application/json" -H "x-api-key: $ANTHROPIC_API_KEY" -H "anthropic-version: 2023-06-01" -d @- > /tmp/notice-bar-response.json
```

#### Resultatet av första körningen

Visar vilken modell som svarade och varför svaret tog slut.

In:

```sh
jq '{model, stop_reason, usage}' /tmp/notice-bar-response.json
```

Ut:

```text
{
  "model": "claude-opus-5-5",
  "stop_reason": "max_tokens",
  "usage": {
    ...
    "output_tokens": 16000,
    "output_tokens_details": {
      "thinking_tokens": 10473
    },
    ...
  }
}
```

Svaret avbröts innan koden var klar. Modellens tänkande tog 10 473 av de 16 000 tokens som svaret fick rymma.

#### Andra körningen

Samma prompt, men med plats för 24 000 tokens i svaret. Svaret sparas i en ny fil, så att det första finns kvar.

In:

```sh
jq -n --rawfile prompt /tmp/notice-bar-prompt.txt '{model: "claude-opus-5-5", max_tokens: 24000, messages: [{role: "user", content: $prompt}]}' | curl -s https://api.anthropic.com/v1/messages -H "content-type: application/json" -H "x-api-key: $ANTHROPIC_API_KEY" -H "anthropic-version: 2023-06-01" -d @- > /tmp/notice-bar-response-2.json
```

Tar bort nyckeln ur terminalen.

In:

```sh
unset ANTHROPIC_API_KEY
```

#### Resultatet av andra körningen

Visar vilken modell som svarade och varför svaret tog slut.

In:

```sh
jq '{model, stop_reason, usage: {input_tokens: .usage.input_tokens, output_tokens: .usage.output_tokens, thinking_tokens: .usage.output_tokens_details.thinking_tokens}}' /tmp/notice-bar-response-2.json
```

Ut:

```text
{
  "model": "claude-opus-5-5",
  "stop_reason": "end_turn",
  "usage": {
    "input_tokens": 848,
    "output_tokens": 19518,
    "thinking_tokens": 12244
  }
}
```

Svaret blev klart. Modellens tänkande tog 12 244 av de 19 518 tokens i svaret.

#### Texten ur svaret

Tar ut texten ur svaret.

In:

```sh
jq -r '.content[] | select(.type == "text") | .text' /tmp/notice-bar-response-2.json > /tmp/notice-bar-text.txt
```

#### Kontroll av texten

Kontrollerar att svaret är komplett: de tre första och de tre sista raderna i filen.

In:

```sh
head -n 3 /tmp/notice-bar-text.txt && tail -n 3 /tmp/notice-bar-text.txt
```

Ut:

````text
```vue
<script lang="ts">
export interface TextRun {
  - Komponenten filtrerar inte på `status`. Jag har antagit att API:et bara skickar publicerade notiser.
  - Rubriker i texten (`heading-2` och `heading-3`) renderas som stiliserade stycken och inte som `h2` och `h3`. Annars hamnar de före sidans `h1` i rubrikstrukturen.
- **`position: sticky`.** Komponenten ska ligga direkt i sidans yttersta layoutbehållare. Sticky fungerar bara inom föräldraelementet.
````

Svaret börjar med ett kodblock (`vue`) och slutar med modellens egna anteckningar efter koden. Koden måste därför klippas ut ur svaret.

#### Kodblockets rader

Letar upp raderna där kodblocket börjar och slutar.

In:

```sh
grep -n '^```' /tmp/notice-bar-text.txt
```

Ut:

```text
1:```vue
568:```
```

Koden ligger på rad 2 till 567. Raderna efter rad 568 är modellens anteckningar.

### Vad modellen fick se

Modellen `claude-opus-5-5` fick bara prompten, som ett enda meddelande utan systemprompt. Vi anropade den direkt via API:et den 8 december 2026, så den såg ingenting annat av Utpost.

- Prompten innehåller de tre typerna `TextRun`, `Block` och `Notice` ur `lib/notices.ts`, med kommentaren om `kind`
- Modellen såg varken `CLAUDE.md`, reglerna i `.claude/rules` eller någon annan kod, till exempel `NoticeList.vue` och `RichText.vue`
- Anropet var 848 tokens in

### Modellens första version

Modellens kod ligger orörd i en egen commit, och varje anpassning är en egen commit efter den. Den enda skillnaden mot svaret är att kodblockets två rader är borta. Anteckningarna som modellen skrev efter koden sparade vi utanför repot.

#### Koden

Kopierar koden i kodblocket, rad 2 till 567, till komponenten. Kodblockets egna rader (1 och 568) följer inte med.

In:

```sh
sed -n '2,567p' /tmp/notice-bar-text.txt > client/src/components/NoticeBar.vue
```

Sparar anteckningarna efter kodblocket i en fil utanför repot.

In:

```sh
sed -n '569,$p' /tmp/notice-bar-text.txt > /tmp/notice-bar-notes.txt
```

#### Kontroll av komponenten

Kontrollerar att komponenten börjar med `<script lang="ts">` och slutar med `</style>`.

In:

```sh
head -n 3 client/src/components/NoticeBar.vue && tail -n 3 client/src/components/NoticeBar.vue
```

Ut:

```text
<script lang="ts">
export interface TextRun {
        text: string;
        }
}
</style>
```

#### Statusen före commiten

Visar vad som ändrats. Bara `NoticeBar.vue` ska vara ny.

In:

```sh
git status --short
```

Ut:

```text
 M docs/ai-in-pipeline.md
?? client/src/components/NoticeBar.vue
?? docs/decisions/ai-granskning.md
```

#### Commit 1

Lägger bara komponenten i commiten och sparar den. Vi hoppar över pre-commit-hooken (ett skript som Git kör före varje commit) med `--no-verify` för just den här commiten. Hooken kör lint (kontroller som hittar fel i koden), och modellens orörda kod klarar inte lint.

In:

```sh
git add client/src/components/NoticeBar.vue
git commit --no-verify -m "Add NoticeBar as generated by claude-opus-5-5, untouched except for the code fence"
```

Modellens orörda kod är commiten `7de5f1b`.

## Ändringarna

Vi har gått igenom ändringarna utifrån de fem frågorna: data, form, tillstånd, säkerhet och tangentbordsnavigering. Här beskriver vi vad vi ändrade, varför vi gjorde det och vad vi lärde oss på vägen.

### Uppdatering 15 december 2026

Avsnitten nedan beskriver notisfältet som det var efter PR 82. I PR 86 gjorde vi om det.

- Notiserna ligger nu under varandra. Fältet byter inte notis automatiskt, och knappen för att pausa är borttagen
- Kryssrutan "Visa utkast för notiser" flyttade från startsidan till `NoticeBarLoader`, så redaktörer ser den på alla sidor
- `NoticeList` visar bara notiserna för en guide, på guidesidan. Startsidan visar inga notiser utöver notisfältet

### Vi använder appens egna typer, text och länkar

Modellen kände inte till appen och byggde därför egna lösningar för sådant som redan fanns i klienten. Ändringarna ligger i commiten `7aaf81e` och handlar om data.

- Vi använder nu typerna `TextRun`, `Block` och `Notice` från `lib/notices.ts`. Modellen skapade egna kopior av typerna, som riskerar att bli fel när originalen ändras
- `RichText` visar nu innehållet i en notis på samma sätt som i guiderna, så vi tog bort modellens egen lösning. Koden för rubriker och listor hade ändå aldrig kunnat användas, eftersom CMS-fältet bara tillåter stycken och länkar
- Länken till guiden använder nu `RouterLink`, som byter sida utan att ladda om hela appen. Med en vanlig länk hade appen glömt vilka notiser användaren redan hade stängt

### Vi tog bort modellens skydd mot `javascript:`-länkar

Modellen hade lagt in ett skydd som stoppade länkar som börjar med `javascript:`. Sådana länkar kan köra kod när någon klickar på dem.

När vi tog bort modellens egen lösning för textvisning försvann också det skyddet. Vi valde att inte lägga till ett nytt, eftersom API:et bara läser notiser och det bara är personer med redigeringsbehörighet i Contentful som kan lägga in länkar. Guiderna visas dessutom redan utan motsvarande skydd.

### Vi rättade kodfel och förbättrade tillgängligheten

Biome hittade åtta fel i modellens kod. Vi rättade dem. Ändringarna ligger i commiten `e1f25e7` och handlar framför allt om form och tangentbord.

- Biome sorterade importer och formaterade filen enligt resten av klientens kodstil, bland annat med dubbla citattecken och rätt radbrytningar
- Ikonerna för de olika nivåerna har nu `aria-hidden` på själva `svg`-elementet, så att skärmläsare hoppar över dem. Biome kräver att varje SVG antingen har en titel eller markeras med `aria-hidden`
- Vi tog bort `role="group"` från notisen, eftersom Biome föreslog ett `fieldset` som är avsett för formulär och därför inte passade här. Räknaren "2 / 3" lästes upp av skärmläsare i stället för etiketten "Notis 2 av 3", och vi tog bort den i ett senare steg

### Vi anpassade koden till projektets regler

Modellen kunde inte veta vilka regler som gäller för kod i projektet. Ändringarna ligger i commiten `05541b6` och handlar om form.

- Vi tog bort modellens `? :` och användning av `&&` och `??` utanför `if`-satser, så att villkoren använder `if` och `else`. Alla `if`-satser har också klammerparenteser
- Vi gjorde variabelnamnen mer beskrivande: `rootElement` i stället för `rootEl` och `dismissedIdentifiers` i stället för `dismissedIds`. Även CSS-variablerna fick tydligare namn: `--notice-bar-*` i stället för `--nb-*`

### Vi anpassade CSS:en till projektets regler

- Vi bytte till logiska CSS-egenskaper, som anpassar sig efter textens skrivriktning. Exempelvis använder vi `inline-size` och `inset-block-start` i stället för fysiska egenskaper
- Brytpunkten är nu 48 rem, i linje med resten av appen. På små skärmar är räknaren dold visuellt, men finns fortfarande tillgänglig för skärmläsare

### Vi visar notisfältet på alla sidor

Modellens komponent tog emot notiserna som en prop (ett värde som skickas in från en annan komponent), men beskrev inte var komponenten skulle visas eller hur notiserna skulle hämtas. Ändringarna ligger i commiten `709d7b3` och handlar om tillstånd.

- `NoticeBarLoader` hämtar notiserna med en egen GraphQL-fråga. Redaktörer ser kryssrutan "Visa utkast" under notisfältet och kan förhandsgranska utkast. API:et kontrollerar rollen, så besökare får aldrig utkast
- Om svaret är tomt eller anropet misslyckas visas inget notisfält
- `App.vue` placerar fältet ovanför `MainHeader`, vilket gör att det finns kvar även när användaren navigerar mellan sidor

### Vi rättade problem som upptäcktes vid en andra granskning

Vi lät Claude göra ytterligare en granskning med `ponytail-review`. Den granskar ändringar ungefär som en erfaren utvecklare skulle göra och förklarar varje problem den hittar. Till skillnad från den första granskningen läste den även komponenten tillsammans med den omgivande koden. Det gjorde att den hittade problem som inte var uppenbara när man bara tittade på komponenten. Rättningarna finns i `6e95402` och `90388da`.

- På pekskärmar kunde notisfältet fastna i pausat läge, eftersom webbläsaren skickar `mouseenter` vid en tryckning men inget `mouseleave` förrän användaren trycker någon annanstans. Vi ändrade därför så att fältet bara pausas när muspekaren är över det
- Vi tog bort `margin: 0` och `padding: 0`, eftersom CSS-återställningen i `global.css` redan hanterar det
- Sidhuvudet kunde växa till hela sidans höjd när notisfältet visades, eftersom sidans rutnät bara hade tre rader. Vi lade därför till en fjärde rad i `#app` när notisfältet visas

### Vi provade en fast position men tog bort den igen

Vi testade att låta notisfältet ligga kvar högst upp när användaren scrollar på sidan, med `position: sticky`. Vi lade också till utrymme för att fokuserade element inte skulle hamna bakom fältet.

Det fungerade inte som tänkt. I ett CSS-rutnät kan ett element med `position: sticky` bara röra sig inom sin egen rad. Eftersom raden var lika hög som notisfältet kunde det alltså inte ligga kvar högst upp på sidan.

Vi provade även en layout med en kolumn, men valde till slut att ta bort funktionen. Notisfältet följer därför med sidan när användaren rullar.

Vi lade också till en knapp för att pausa och starta bytet och tog bort den igen. Efter AI-granskningen lade vi tillbaka den, se [Granskningen av PR 82](#granskningen-av-pr-82).

### Vi gjorde om utseendet

Modellens förslag passade inte riktigt in i appens utseende. Vi gjorde därför om layouten och anpassade den till befintliga komponenter. Ändringarna ligger i commiten `d1c3426` och handlar om form.

- Texten består nu av en titel på en rad och en beskrivning som kortas efter två rader, med ikonen till vänster och stängknappen till höger. Vi tog bort pilarna och räknaren
- Informations- och varningsikonerna är samma som appen använder i `ErrorMessage.vue`. Stängknappen sitter på samma plats som menyknappen i sidhuvudet
- Marginaler och avstånd följer sidhuvudets utformning, och textstorlekarna följer `NoticeList`, komponenten som visar notiserna på startsidan

### Vi finjusterade utseendet i webbläsaren

Efter den första omgången fortsatte vi att justera komponenten utifrån hur den faktiskt såg ut i webbläsaren. Även dessa ändringar ligger i commiten `d1c3426`.

- Titeln är 1,25 rem, beskrivningen 1 rem och länken 0,875 rem, i linje med `NoticeList`. Beskrivningen kortas efter två rader och på större skärmar kortas även titeln efter en rad
- Nivåikonen är 4 rem och stängknappen 2 rem, samma storlek som menyikonen i sidhuvudet. Även placeringen följer sidhuvudet
- Vi tog bort kantlinjen under notisfältet. Avståndet ovanför och under fältet är 0,5 rem på större skärmar och 1 rem på små skärmar

### Vi förenklade koden när pilarna försvann

När vi tog bort pilarna byter notisfältet bara notis automatiskt. Då behövdes inte längre all kod som hanterade manuell navigering. Ändringarna ligger i samma commit, `d1c3426`.

- Vi tog bort `showPrevious`, `showNext` och `pauseRotation`, och därmed även importen av `nextTick`
- `NoticeContent` bygger nu upp innehållet i två delar: en rubrikrad med titel och länk samt en beskrivning
- `isAdvancing` avgör nu bara om det är dags att byta notis. Fältet måste vara synligt, användaren får inte ha valt minskad rörelse eller pausat bytet med knappen, muspekaren och tangentbordsfokus måste vara utanför fältet och det måste finnas fler än en notis

### Vad vi valde att lämna som det är

Alla problem behöver inte lösas inom ramen för en enskild ändring. Det finns några saker vi känner till men som vi har valt att inte ändra just nu.

- En stängd notis kommer tillbaka när sidan laddas om, till exempel när användaren klickar på logotypen, som är en vanlig länk. Vi sparar stängda notiser enbart i minnet, på samma sätt som inloggningstoken i `lib/token.ts`
- Komponenten har ännu inga tester
