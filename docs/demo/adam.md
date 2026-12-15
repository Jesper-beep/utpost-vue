# Adams punkter

## En guide från Contentful

### Vad

En redaktör skriver en guide eller en notis i Contentful (ett CMS, Content Management System, där redaktionen skapar och hanterar innehåll).

När redaktören publicerar anropar Contentful API:et via en webhook (ett automatiskt anrop), så att innehållet syns direkt. Utan webhook kan det dröja upp till en minut.

### Vårt val

Texten till guider och notiser ligger i Contentful och resten av informationen i Postgres. API:et sätter ihop dem när en besökare öppnar en guide.

Vi använder Contentful eftersom kursuppgiften krävde det.

### Ett alternativ

Utpost hade kunnat klara sig utan ett CMS, med redigering direkt i appen. Vi hade inte tid att bygga det.

### Priset vi betalar

- Gratisnivån tillåter 100 000 anrop i månaden och är främst avsedd för test och lärande
- Om vi når gränsen pausas läsningen tills nästa månad
- Om Contentful inte svarar visar API:et den senast hämtade texten, och finns ingen sådan visar guidesidan meddelandet "Guidens text går inte att visa just nu"

## AI i pipeline

### Vad

Vid varje PR startar en AI-granskare som går igenom den ändrade koden och lämnar kommentarer utifrån en mall. AI-granskaren har också fått viss information om Utpost som hjälp vid granskningen.

AI-granskaren får bara kommentera koden. Varje utvecklare avgör själv om den vill följa AI:ns förslag eller göra något annat.

### Vårt val

AI-granskaren får varken stoppa en merge eller slå ihop kod på egen hand. Den körs utanför vårt vanliga CI-flöde och kan därför inte stoppa ett bygge eller andra körningar.

Det är alltså alltid utvecklaren som ansvarar för att bedöma kommentarerna och fatta beslut om koden.

### Ett alternativ

Vi hade kunnat lägga mer tid på att precisera vad AI-granskaren ska leta efter och vad vi i gruppen anser vara allvarliga brister.

Vi hade till exempel kunnat ge den tydligare instruktioner om vad den ska granska när det gäller säkerhet och tillgänglighet.

### Priset vi betalar för en AI-granskare

Här stöter vi på det klassiska problemet: "Who will guard the guards themselves?" (Quis custodiet ipsos custodes, på latin).

AI-modellen ska granska utvecklarnas kod, men någon i teamet måste också granska AI-modellens kommentarer. Det innebär ytterligare ett granskningssteg.

Tid är pengar, och här riskerar vi att skapa dubbelarbete. Vi bedömde att AI-granskaren i sin nuvarande form behöver mer information om teamet, våra arbetssätt och Utpost för att verkligen kunna hjälpa oss.

Vi tror också att många utvecklare redan använder AI som stöd i sitt arbete. Det innebär att en del av den kod som når en PR redan har granskats med hjälp av AI. Därför är det inte självklart att ytterligare en AI-granskare tillför tillräckligt mycket värde.
