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
