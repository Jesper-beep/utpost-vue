---
title: "AI i pipelinen"
description: "Hur vi använder AI i vår utvecklingsprocess - från granskning av pull requests till vilka regler vi sätter upp och hur vi utvärderar resultatet."
created: "2026-12-07"
published_date: "-"
last_modified_date: "2026-12-07"
version: "1"
---

## Storlek och kostnad

Ord och tokens nedan gäller systemprompten, det vill säga instruktionerna som skriptet skickar till modellen före diffen, loggen eller koden. Priset för `claude-opus-5-5` är 4 USD (41,28 SEK) per miljon tokens in och 20 USD (206,40 SEK) per miljon tokens ut, där modellens tänkande räknas som tokens ut. Det högsta priset per körning gäller full indata och ett fullt svar, så de flesta körningar kostar mycket mindre. Kronbeloppen bygger på kursen 1 USD = 10,32 SEK från den 7 december 2026.

### `ai-review`

#### Systemprompt

1 198 ord, cirka 2 000-2 500 tokens

#### Högsta pris per körning

Cirka 0,41 USD (4,23 SEK), varav 0,01 USD (0,10 SEK) för systemprompten, 0,08 USD (0,83 SEK) för en diff på 60 000 tecken och 0,32 USD (3,30 SEK) för ett svar på 16 000 tokens

### `ai-explain`

#### Systemprompt

828 ord, cirka 1 300-1 700 tokens

#### Högsta pris per körning

Cirka 0,41 USD (4,23 SEK), varav 0,01 USD (0,10 SEK) för systemprompten, 0,08 USD (0,83 SEK) för en logg på 60 000 tecken och 0,32 USD (3,30 SEK) för ett svar på 16 000 tokens

### `ai-test`

#### Systemprompt

206 ord, eller 343 ord för Vue-komponenter som också får reglerna i `vue.txt`. Cirka 350-700 tokens

#### Högsta pris per körning

Cirka 0,34 USD (3,51 SEK) med en källfil på 10 000 tecken. Skriptet skickar hela filen, så en större fil kostar mer

Kortas svaret av skriver skriptet ingen testfil, men körningen kostar ändå

## Extra inkluderingar

AI-granskningen ser bara ändringarna i en PR, inte hela koden. Därför spelar det roll vilka mappar diffen tar med: en ändring utanför dem granskas aldrig.

Från början tog vi bara med `client/src` och `api/src`. Vi har lagt till fyra mappar, eftersom dom innehåller kod som påverkar säkerheten eller användarna.

Vi tar inte med genererade typer (`client/src/gql`) eller tester.

### Tillagda mappar

- `shared/src`: ...
- `functions/src`: ...
- `client/nginx`: ...
- `client/router`: ...

## Vad vi kopplade in

...

## Vad vi skickar, och till vem

## Utvärderingen

## Våra regler

Vårt projekt har ett antal regler, varav specifika testregler finns som prompt/instruktion i `scripts/ai-checks/prompts`- den är tänkt att användas för att skriva tester för nya och befintliga komponenter.

## Den genererade komponenten

Vi valde att bugga om och vidareutveckla "notis-komponenten". Den får nu ett annat utseende och funktionalitet där alla notiser visas i omgångar. Användaren kan själv bläddra mellan dem samt avfärda dem.

Komponenten ska ha olika färger beroende på typ av notis samt ikoner för att bläddra och avfärda.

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

#### Förberedelse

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

Ber om nyckeln utan att visa den och sparar den i miljövariabeln.

In:

```sh
read -s ANTHROPIC_API_KEY && export ANTHROPIC_API_KEY
```

#### Första körningen

Skickar prompten med plats för 16 000 tokens (bitar av text som modellen räknar i) i svaret och sparar hela svaret.

In:

```sh
jq -n --rawfile prompt /tmp/notice-bar-prompt.txt '{model: "claude-opus-5-5", max_tokens: 16000, messages: [{role: "user", content: $prompt}]}' | curl -s https://api.anthropic.com/v1/messages -H "content-type: application/json" -H "x-api-key: $ANTHROPIC_API_KEY" -H "anthropic-version: 2023-06-01" -d @- > /tmp/notice-bar-response.json
```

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

Tar ut texten ur svaret.

In:

```sh
jq -r '.content[] | select(.type == "text") | .text' /tmp/notice-bar-response-2.json > /tmp/notice-bar-text.txt
```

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

#### Commit 1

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

Lägger bara komponenten i commiten och sparar den. Vi hoppar över pre-commit-hooken (ett skript som Git kör före varje commit) med `--no-verify` för just den här commiten. Hooken kör lint (kontroller som hittar fel i koden), och modellens orörda kod klarar inte lint.

In:

```sh
git add client/src/components/NoticeBar.vue
git commit --no-verify -m "Add NoticeBar as generated by claude-opus-5-5, untouched except for the code fence"
```

Modellens orörda kod är commiten `7de5f1b`.

### Ändringar

Vi grupperar ändringarna efter de fem frågorna: data, form, tillstånd, säkerhet och tangentbord.

#### Data: typer, text och länk

Modellen kände inte till hur Utpost hämtar och visar notiser, så den byggde egna lösningar för sådant som klienten redan har. Ändringarna ligger i commiten `7aaf81e` och svarar på frågan om data.

- Typerna `TextRun`, `Block` och `Notice` hämtas nu från `lib/notices.ts`. Modellen skrev egna kopior, som blir fel så fort originalen ändras
- `RichText` ritar texten i en notis, precis som i guiderna, så modellens egen kod för det är borttagen. Dess kod för rubriker och listor kunde ändå aldrig köras, eftersom CMS-fältet bara tillåter stycken och länkar
- Länken till guiden är en `RouterLink`. En vanlig länk laddar om hela sidan, och då vet appen inte längre vilka notiser användaren har stängt

#### Vad vi tappade

Modellen släppte inte igenom länkar som börjar med `javascript:`. En sådan länk kör kod när någon klickar på den. `RichText` har inget sådant filter, så skyddet försvann när vi tog bort modellens kod. Vi lade inte till något eget filter, eftersom redaktionen skriver länkarna i CMS:et och guiderna redan visas utan filter.

#### Form: lintfel och tillgänglighet

Biome (verktyget som kontrollerar och formaterar koden) hittade 8 fel i modellens kod. Efter ändringarna har filen inga fel kvar. Ändringarna svarar på frågorna om form och tangentbord.

- Biome sorterade importerna och formaterade filen som resten av klienten, med dubbla citattecken och radbrytningar
- Ikonerna för nivåerna har `aria-hidden` på själva `svg`-elementet, så att skärmläsare hoppar över dom. Biome kräver en titel eller `aria-hidden` på varje SVG
- Vi tog bort `role="group"` från notisen, eftersom Biome föreslog ett `fieldset`, som är till för formulär. Räknaren "2 / 3" läses nu upp av skärmläsare och ersätter etiketten "Notis 2 av 3"
