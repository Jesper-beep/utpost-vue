---
title: "AI-granskning"
description: "Beslut om vilken roll AI-steget ska ha i pipelinen: ska det bara kommentera en pull request eller också kunna stoppa en merge? Beslutet bygger på utvärderingen av PR 82 och är en del av M11-momentet."
created: "2026-12-08"
published_date: "2026-12-08"
last_modified_date: "2026-12-15"
version: "1"
---

## Beslut

AI-steget får bara kommentera. Jobbet AI-granskning (förslag) skickar diffen (ändringarna i en pull request) till en språkmodell och publicerar svaret som en kommentar. Modellen kan inte göra pipelinen röd, godkänna en pull request eller slå ihop den, och den ersätter ingen mänsklig granskare.

Jobbet är inte ett krav i branch protection (grenskyddet). En människa godkänner alltid en pull request innan vi slår ihop den med `main`.

### Varför vi valde det

- Modellen ser bara ändringarna i pull requesten. Den ser inte resten av koden, våra designval eller hur sidan beter sig, så den kan missa sådant som en människa upptäcker direkt
- På PR 82 gav granskningen tre punkter: en som var rätt, en som en människa måste avgöra och en som var fel. Hade jobbet kunnat stoppa en merge, hade en människa behövt köra över modellen på två av dem. Se [granskningen av PR 82](../ai-in-pipeline.md#granskningen-av-pr-82)
- En kommentar kan vi ignorera. Ett stopp ger oss extra arbete varje gång modellen har fel
- Innehållet i en diff kan försöka styra modellen, och en systemprompt är inget säkert skydd mot det. Därför har AI-jobbet ingen behörighet att ändra något

## Alternativen vi jämförde

Vi jämförde två sätt att använda AI-steget i pipelinen och bedömde båda med samma fyra frågor.

Vi har inte provat alternativet där modellen kan stoppa en merge. Vår bedömning bygger på granskningen av en enda pull request med tre punkter.

### Ett förslag utanför branch protection (valt alternativ)

#### Vad steget får göra

Läsa ändringarna och skriva en kommentar. Det får inte pusha ändringar, godkänna en pull request eller slå ihop den.

#### Vad händer när modellen har fel?

Vi läser kommentaren och avgör själva om den stämmer. På PR 82 var punkt 3 fel för vår sida, och vi behövde prova i webbläsaren för att se det.

#### Vad kostar det?

Enligt vår uppskattning kostar en granskning cirka 0,12 - 0,26 USD (1,24 - 2,68 SEK). Varje ny push ger en ny granskning till samma kostnad. Se [Vad granskningen kostade](../ai-in-pipeline.md#vad-granskningen-kostade).

#### Vad händer om diffen försöker styra modellen?

Det värsta som kan hända är att modellen skriver en missvisande kommentar. Den kan vi ignorera.

### En kontroll som kan stoppa en merge

#### Vad steget får göra

AI-granskningen blir ett krav i branch protection. Då går en pull request inte att slå ihop förrän jobbet har gått igenom utan fel.

#### Vad händer när modellen har fel?

Pull requesten blir stående tills någon har granskat resultatet och avgjort att modellen har fel. På PR 82 hade punkt 2 och 3 kunnat stoppa en ändring som vi ville slå ihop.

#### Vad kostar det?

Granskningen kostar lika mycket som i det första alternativet. Dessutom tar det tid att hantera varje felaktigt stopp.

#### Vad händer om diffen försöker styra modellen?

Den som skriver ändringarna kan försöka påverka om modellen stoppar eller släpper igenom pull requesten.

## Vad som hade fått oss att byta

AI-granskaren ska aldrig få godkänna eller slå ihop en pull request. Det är alltid utvecklaren som ansvarar för att bedöma kommentarerna och fatta beslut om koden. Däremot hade vi kunnat lita mer på kommentarerna.

### Mer sammanhang och tydligare instruktioner

I sin nuvarande form behöver AI-granskaren mer information om teamet, våra arbetssätt och Utpost för att verkligen kunna hjälpa oss. Med mer tid hade vi kunnat precisera vad den ska leta efter och vad vi i gruppen anser vara allvarliga brister, till exempel inom säkerhet och tillgänglighet.

### Bevis på att den hjälper

- Om den flera gånger hittar buggar som vi i gruppen har missat

### Vem granskar granskaren?

Här stöter vi på det klassiska problemet "Who will guard the guards themselves?" (Quis custodiet ipsos custodes, på latin). AI-granskaren granskar utvecklarnas kod, men någon i teamet måste också granska dess kommentarer. Det är ytterligare ett granskningssteg, och tid är pengar.

Många utvecklare använder dessutom redan AI som stöd i sitt arbete, så en del av koden som når en pull request har redan granskats med hjälp av AI. Sparar AI-granskaren mer tid än det extra steget kostar, hade vi litat mer på den.
