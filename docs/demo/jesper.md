# Jespers punkter

## Skuld 18: skapa konto på webbplatsen

### Vad

En skuld är ett problem som vi har upptäckt och dokumenterat i [debt.md](../debt.md). Skuld 18 handlade om att användarna inte kunde skapa konton via webbplatsen.

Vid M12 hade vi åtgärdat nästan alla skulder.

### Före

Servern kunde skapa konton, men webbplatsen saknade en registreringsvy. Användarna kunde alltså inte registrera sig via webbplatsen.

### Efter

Vi löste skulden i PR 47 genom att skapa `RegisterView.vue` och integrera den i appen. Nu kan användarna skapa konton direkt via webbplatsen.

### Varför vi visar den här skulden

Den här skulden visar konkret hur en teknisk brist påverkar användningen av appen och hur vi har åtgärdat den. Även en relativt liten förbättring kan göra appen mer komplett och användbar.

## Hur en tur ser ut med och utan inloggning

### Vad

Utan att logga in kan du se en tur med anteckningar och bilder. Mätpunkterna, till exempel GPS-positioner, höjd och puls, visas däremot bara för inloggade användare.

API:et styr vilken information som visas. Om användaren saknar en giltig token (ett bevis på inloggning) returnerar GraphQL-fältet `Tour.logs` värdet `null`. Det innebär att mätpunkterna inte visas.

### Vårt val

Vi vill att Utpost ska vara öppet. Besökare ska kunna utforska appen och få en känsla för vad den erbjuder innan de skapar ett konto. Förhoppningen är att det gör dem mer benägna att registrera sig.

Det är alltså bara mätpunkterna som kräver inloggning. All data i stagingmiljön är dessutom påhittad.

Det här är skuld 7 i [debt.md](../debt.md), och valet står i [known-issues.md](../known-issues.md#turer-och-bilder-kan-läsas-utan-inloggning).

### Ett alternativ

Vi hade kunnat låsa hela appen bakom inloggning. Då hade besökarna behövt skapa ett konto innan de kunde se några turer.

### Priset vi betalar

Den som har en webbadress till en tur kan se användarens anteckningar och bilder. Det går också att hämta själva bildfilerna direkt från `/uploads`, utan att logga in.

Vi tog bort tre REST-anrop som tidigare exponerade mer information. Ett av dem skickade med e-postadresser och riktiga namn, och ett annat skickade med mätpunkterna.

En annan begränsning är att vi bara sparar inloggningstoken i minnet. Därför loggas du ut om du laddar om sidan. Undvik alltså att uppdatera sidan under presentationen.
