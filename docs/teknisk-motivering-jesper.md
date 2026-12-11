# Teknisk motivering: Säkerhet

## Beslut

Kontrollen säkerhet visar rött i pipelinen om Trivy hittar en `HIGH` eller `CRITICAL` sårbarhet. Så den får inte stoppa körningar under `HIGH`.

## Vad den stoppar och vad den släpper igenom

Kontrollen stoppar om Trivy hittar en sårbarhet som antingen är `HIGH` eller `CRITICAL` från en sårbarhetsdatabas över kända CVE. Sen jämför den våra paketversioner mot den. PR #81 stoppade körningen då den hittade 3 sårbarheter med allvarlighetsgraden `HIGH`. Ett av de var paketet `busybox`, där vi installerade en version som hade ett känt fel som hade en patch.

### Röd körning

<https://github.com/Jesper-beep/utpost-vue/actions/runs/47923432110>

### Något kontrollen inte ser

Ett exempel som kontrollen inte ser är våran `seed.js` där vi trycker in testkonton med lösenordet `Hemligt123`.

## Alternativet vi valde bort

Vi valde bort alternativet att köra Trivy med `exit-code:0`, vi kör `exit-code:1`. Det gör att körningen stannar istället för att fortsätta skanna igenom.

## Priset

Kontrollen tar i snitt mellan 2 - 3 minuter när körningen är grön. Det kör samtidigt som de andra kontrollerna så inte så farligt lång tid. Vi har inte haft några falsklarm. Den gången den visade rött så var det ett verkligt problem. Underhåll är typ ingenting, kanske en uppgradering när det släpps en ny version av Trivy. Det kostar inget att köra.

## Vad som hade fått mig att byta

Vi hade bytt om Trivy databas inte hade gått att hämta och körningen blir röd pga det.

Vi hade väll tagit bort kontrollen om samma körning hade blockats flera gånger utan att det finns någon lagad version.

## Dokumentationen jag läste

### Sidan

<https://trivy.dev/docs/v0.77/guide/configuration/filtering/> och [security.md](security.md)

### Läst

2026-12-11

### Det som avgjorde

Sidan förklarade när man ska använda diverse `--severity` vilket gjorde att vi valde att inte ha med de fynd som är under `severity` `HIGH`. Vi har även att den ska hoppa över sårbarheter som inte har någon fix ännu.

### Det den inte svarade på

Det mesta vi hade användning av nämns på den hemsidan.

## Underskrift

Jesper, Reijs

Jag har skrivit det här själv och kan försvara det muntligt.
