# Essigweltkarte

Die Weltkarte verwendet eine flächentreue Equal-Earth-Projektion. Die Kontinente bleiben in ihrer relativen Fläche vergleichbar, während genügend Platz für ein gerundetes Weltbild mit geografischem Gradnetz bleibt. Die Karte startet mit der Schweiz als ausgewählter Region. Der Punkt bezeichnet Biottos Lädeli an der Hauptstrasse 90 gemäss amtlichem Gebäudeadressverzeichnis. Die übrigen Punkte stehen für die redaktionellen Schauplätze. [Equal Earth, Originalpublikation](https://doi.org/10.1080/17538947.2018.1501107) · [swisstopo, amtliches Gebäudeadressverzeichnis](https://api3.geo.admin.ch/rest/services/ech/MapServer/ch.swisstopo.amtliches-gebaeudeadressverzeichnis/100357396)

## Kartengrundlage und Darstellung

| Ansatz | Eignung |
| --- | --- |
| MapLibre GL JS | Geeignet für umfangreiche Vektorkacheln, Detailstufen und regionale Kartenstile. Acht Schauplätze lassen sich mit erheblich kleinerer Laufzeit und ohne Kachelinfrastruktur abbilden. [MapLibre](https://maplibre.org/maplibre-gl-js/docs/) |
| OpenStreetMap | Geeignet für Strassen, Adressen und feinräumliche Orientierung. Öffentliche Rasterkacheln werden ohne Verfügbarkeitsgarantie angeboten. [OpenStreetMap Foundation](https://operations.osmfoundation.org/policies/tiles/) |
| Natural Earth, TopoJSON und D3 Geo | Für einen Weltatlas reichen die globalen, gemeinfreien Vektordaten in mittlerem Massstab. D3 Geo berechnet die Vektorpfade beim Bau. Die Browserinteraktion arbeitet auf den gespeicherten SVG-Geometrien ohne Bibliothek, Kartendienst oder externen Zugriff. |

Der Datenstand ist Natural Earth 5.1.2 im Ausgangsmassstab 1:50 Mio. Die Grundlage übernimmt die in der «independent map-unit view» abgebildeten Karteneinheiten. Grenzverläufe sind für den Weltmassstab generalisiert. Die kartografische Einteilung dient der Orientierung und stellt keine politische Anerkennung oder Auskunft über den Rechtsstatus dar. [Natural Earth, Admin-0-Daten](https://www.naturalearthdata.com/downloads/50m-cultural-vectors/) · [Natural Earth, Nutzung](https://www.naturalearthdata.com/about/terms-of-use/) · [TopoJSON-Datenstand und Grenzansicht](https://github.com/cublya/world-atlas)

Die Landflächen behalten eine zurückhaltende Papierfarbe. Ein gedämpftes Grün kennzeichnet Regionen mit Beiträgen und Terrakotta hebt die Auswahl hervor. Landgrenzen und Gradnetz bleiben beim Vergrössern dünn. Zugängliche Punkte, mit «Enter» oder Leertaste wählbar, und die verlinkte Regionenliste vermitteln dieselben Inhalte. Die Zoomschaltflächen, Pfeiltasten im Kartenfokus, Ziehen und Zweifingergesten steuern dieselbe Ansicht. Bei fehlender Kartenansicht stehen die verlinkten Einträge im HTML zur Verfügung.

## Inhalte und Daten aktualisieren

Neue Regionen brauchen einen ISO‑3166‑1‑Alpha‑2‑Ländercode und einen Ortsbezug mit Breiten- und Längengrad. Die Karte erzeugt daraus ihre Punkte. Bestehende Geometrien werden über den Ländercode hervorgehoben. Mehrere Profile im selben Land können über ihre eigenen Punkte und Links aufgerufen werden. Der weltweite Datenstand liegt als `public/assets/academy-map-data.js` vor.

Für eine Neuberechnung einmalig in einem separaten Arbeitsordner installieren und den Projektgenerator ausführen. Der reguläre Aufbau und Betrieb brauchen diese Bibliotheken nicht.

```powershell
$atlasWorkspace = Join-Path $env:TEMP 'biottos-atlas-build'
npm.cmd install --prefix $atlasWorkspace --no-audit --no-fund --save-exact @cublya/world-atlas@3.0.0 d3-geo@3.1.2 topojson-client@3.1.0
node scripts/build-academy-map.js $atlasWorkspace
```

Die Bildnachweise stehen bei den Regionseinträgen. Wikimedia-Bilder werden lokal ausgeliefert. Für verkleinerte Fassungen bleibt die Lizenz der jeweiligen Vorlage massgebend.
