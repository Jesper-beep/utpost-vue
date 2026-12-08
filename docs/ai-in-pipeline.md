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

Vårt projekt har ett antal regler, varav specifika testregler finns som prompt/instruktion i `scripts/ai-checks/prompts`- den är tänkt att användas för att skriva tester för nya och befintliga kommonenter.

## Den genererade komponenten

Vi valde att bugga om och vidareutveckla "notis-komponenten". Den får nu ett annat utsenade och funktionalitet där alla notiser visas i omgångar. Användaren kan själv bläddra mellan dem samt avfärda dem.

Kompoenten ska ha olika färger beroende på typ av notis samt ikoner för att bläddra och avfärda.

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

### Vad modellen fick se

### Modellens första version

### Ändringar
