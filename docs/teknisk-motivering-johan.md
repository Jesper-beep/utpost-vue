# Teknisk motivering: AI-granskning (förslag)

## Beslut

AI-granskningen får aldrig stoppa en merge. Den lämnar bara kommentarer, och en människa avgör alltid om flaggningen är värd att åtgärda.

## Vad den stoppar och vad den släpper igenom

PR 82: AI-granskningen kommenterade att notiserna inte gick att pausa, så vi återskapade pausknappen.

Röd körning: <https://github.com/Jesper-beep/utpost-vue/pull/82> (jobbet blir aldrig rött, så länken går till PR:en där kommentaren fick oss att ändra koden)

AI-granskningen ser bara diffen, alltså ändringarna, och inte resten av koden. Den saknar därför kontexten till en ändring och kan flagga sådant som inte stämmer. På PR 82 var punkt 3 ett exempel: modellen trodde att fokus försvann, men notisfältet följer inte med när sidan rullas.

## Alternativet vi valde bort

Ett alternativ hade varit att låta AI-granskningen göra jobbet rött i pipelinen. Men modellen har inte alltid rätt i sin granskning. Den analyserar bara diffen och ger förslag utifrån det den förstår och ser. Därför valde vi bort att göra jobbet till ett krav.

## Priset

Pengar: uppskattningsvis 0,12–0,26 USD per granskning och högst cirka 0,41 USD per körning. Det är en uppskattning och inte en mätning.

Falsklarm: på PR 82 var en av tre punkter fel och en gick inte att avgöra.

Tid: någon måste läsa kommentarerna och avgöra vilka som är värda att åtgärda.

## Vad som hade fått mig att byta

Jag hade bytt om modellen kunde skanna större delar av kodbasen och förstå kontexten bakom koden vi implementerar. Det förutsätter också en tydlig harness som gör att modellen bara meddelar kritiska kodfel, säkerhetsluckor eller andra åtgärder som med stor sannolikhet har betydelse för PR:en.

## Dokumentationen jag läste

### Sidan

<https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations> (Anthropic, "Reduce hallucinations")

### Läst

2026-12-16

### Det som avgjorde

Sidan säger att modeller som Claude "can sometimes generate text that is factually incorrect", och att tekniker för att minska det inte tar bort det helt: "Always validate critical information, especially for high-stakes decisions." Det är därför granskningen bara ger förslag och en människa avgör.

### Det den inte svarade på

Sidan är generell. Den säger inget om automatiska kodgranskningar eller om en modell bör få stoppa en merge.

## Underskrift

Johan Norberg, 2026-12-16

Jag har skrivit det här själv och kan försvara det muntligt.
