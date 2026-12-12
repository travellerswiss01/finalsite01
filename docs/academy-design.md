# Gestaltung und Betrieb der Essigakademie

Die Akademie liegt im bestehenden Cloudflare-Storefront unter `/essigakademie`. Im Hauptmenü und im Footer führt ein Link zur Akademie. Die Akademie verwendet dasselbe Logo, dieselbe Warenkorbschublade und denselben Checkout wie der Shop. Der [internationale Benchmark](benchmark.md) dokumentiert 18 Referenzen und drei Entwurfsrichtungen. Die gewählte Richtung setzt die Manufaktur und ihre Produkte zuerst und führt danach in Kartografie, Magazin und Sensorik ein.

## Gestaltungssystem

| Bereich | Festlegung |
| --- | --- |
| Farben | Papier `#f8f5ed`, helle Flächen `#fffdf8`, Text `#173229`, Sekundärtext `#496054`, Terrakotta `#8e3d2c`, Grünfläche `#e6eadf`, Trennlinien `#d7d4c8`. Das Shop-Grün bleibt die Verbindung zum Bestand. |
| Typografie | Georgia für Überschriften, die bestehende Arial-Familie für Lauftext, Menüs und Formulare. Flexible Titelgrössen mit `clamp()` und bis zu 68 Zeichen Lesebreite. |
| Raster und Abstände | Maximal 1260 px Inhaltsbreite, 24 px seitlicher Abstand, auf kleinen Displays 16 px. Die Produktreihe wechselt von vier auf zwei Spalten. Editoriale Doppelflächen werden mobil einspaltig. Unter 400 px stehen die Formularfelder einzeln. |
| Komponenten | Seitenkopf, Akademie-Navigation, Produktreihe mit Variantenaktionen, Quellenlisten, Such- und Auswahlformulare, Ergebnisbereich, Vergleichstabelle und Degustationseintrag. Hervorhebungen erhalten Vorrang durch Schriftgrösse, Abstand und Trennlinien. |
| Interaktion | Links bleiben als Links erkennbar. Primäraktionen haben grünen Grund. Der Fokus hat eine sichtbare Terrakotta-Kontur. Auswahl, Fehler und Ergebniszustände haben zusätzlich eine Textkennzeichnung. Bedienflächen sind für Touch ausgelegt. |
| Bilder | Originale Shop- und Manufakturaufnahmen. Regionale Aufnahmen mit Herkunft und Lizenz. Zuschnitt und Alt-Text richten sich nach dem gezeigten Motiv. |
| Karte | Flächentreue Equal-Earth-Projektion, eigenes Gradnetz, helle Landflächen und gedämpfte Wasserflächen. Regionenliste als textbasierter Zugang. [Kartografischer Entscheid](academy-cartography.md) |
| Sensorik | Drei aufklappbare Merkmalsgruppen und eine beschriftete Vergleichstabelle. Quellenart und fehlende Angaben sind sichtbar. Ein Radardiagramm setzt vergleichbare Messreihen voraus. |
| Barrierefreiheit | Semantische Überschriften, fokussierbare Steuerelemente, beschriftete Formfelder, sichtbarer Tastaturfokus, Live-Meldungen bei Karte und Journal und Links zu allen Regionen ohne JavaScript. Breite Tabellen scrollen auf kleinem Bildschirm innerhalb ihres Containers. |

## Redaktion für Josef

1. Öffne [academy-redaktion.html](academy-redaktion.html) lokal im Browser. Der Editor verändert Shopify erst, wenn du den erzeugten Inhalt dort speicherst.
2. Wähle Lexikon, Magazin, Regionen, Manufakturen oder Geschmacksprofile. Die Startdaten findest du unter `src/academy`. `lexicon.json` enthält Lexikon und Magazin, `regions.json` enthält Regionen und Manufakturen, `profiles.json` die Profile. Eine heruntergeladene Sicherung des zuletzt gepflegten Bereichs hat Vorrang.
3. Bearbeite einen Eintrag oder lege einen neuen an. Füge Quellen und das Aktualisierungsdatum hinzu. Verwende die bestehende URL-Kennung bei einer Korrektur. Bei Fotos aus Shopify Files verwende die öffentliche HTTPS-Bildadresse unter `cdn.shopify.com` und trage Herkunft, Alt-Text und Bildrechte ein.
4. Lade eine JSON-Sicherung herunter. Kopiere den Inhaltstoken. Der Editor verlinkt direkt zur passenden Seite im Shopify-Admin. Ersetze dort den Token im Seiteninhalt und speichere die Seite. Token und JSON sind für zur Veröffentlichung bestimmte redaktionelle Inhalte vorgesehen.
5. Prüfe die Änderung auf der Akademie. Shopify-Inhalte werden serverseitig bis zu fünf Minuten zwischengespeichert. Für einen Rückschritt kann der vorherige Token aus der Sicherung wieder eingesetzt werden.

Der Server liest die fünf sichtbaren, mit `seo.hidden=1` aus der Shop-Suche und Indexierung genommenen Shopify-Seiten über die bestehende Storefront API. Pro Bereich werden validierte Einträge nach URL-Kennung übernommen. Bei einer ungültigen Antwort, Fehlern des Shopify-Dienstes oder einem neuen Deploy ohne Redaktionseinträge steht die mitgelieferte Ausgabe zur Verfügung. Das bestehende Shopify-Journal bleibt an seinem bisherigen Ort und ist aus dem Magazin verlinkt. Metaobjects und Metafields als primäre Inhaltsquelle hätten zusätzlich einen Storefront-Token mit den entsprechenden Leserechten erfordert. [Storefront-Authentifizierung](https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api) · [Shopify SEO](https://shopify.dev/docs/apps/build/marketing/optimize-storefront-seo)

## Essigfinder und Kaufweg

Die Regeln stehen in `src/academy/finder.js`. Kulinarische Eignung entscheidet vor Sortimentsverfügbarkeit. Menüoptionen sind beim Eingang auf erlaubte Werte beschränkt. Empfehlungen beruhen auf Gericht, Zutat und Verwendung sowie optionalen Vorlieben. Die Dosierung bezeichnet einen Einstieg zum Abschmecken. Vor einer Regeländerung `npm test` ausführen und Szenarien für die geänderte Kombination ergänzen.

Der Shop liefert Originaltitel, Bilder, Preis, Gebinde und Bestellbarkeit. Die Akademie hinterlegt eine redaktionelle Reihenfolge und passende kurze Anwendungsbeschreibungen. Die Bestellformulare nutzen den vorhandenen Biottos-Warenkorb und verweisen ohne JavaScript auf den Shopify-Warenkorb. Der Checkout bestimmt die angezeigten Versandoptionen. Für Berechnungen von Deckungsbeitrag pro Liter oder Arbeitsstunde fehlt eine bestätigte Kosten- und Zeitbasis. Preise lassen sich weiter ausschliesslich im bestehenden Shopify-Workflow pflegen.

## Datenschutz und Qualitätssicherung

Degustationseinträge und Fotos liegen in der IndexedDB des Browsers. Der Export kann private Notizen und Fotos enthalten. Der Import validiert die Sicherung vor dem Schreiben, erhält vorhandene Einträge bei doppelten IDs und fügt gültige neue Einträge zusammen hinzu. Fotos sind als JPEG, PNG oder WebP möglich. Die Akademie fügt weder eigene Tracker noch ein externes Karten-SDK hinzu. Der bestehende Shop verarbeitet den Warenkorb und die Bestellungen. Ausgehende Links öffnen externe Anbieter erst nach der Auswahl durch die Besuchenden. [EDÖB zur Datenschutzerklärung](https://www.edoeb.admin.ch/de/datenschutzerklaerungen-im-internet) · [BLV zu Produktinformationen im Onlinehandel](https://www.blv.admin.ch/de/lebensmitteletikette)

`npm run check` und `npm test` behalten die vorhandenen Prüfungen bei. Die Akademie erweitert sie um Finder-Szenarien, öffentlich erreichbare Inhaltsrouten, kanonische URLs, Sitemap, Shopify-Varianten und die Validierung redaktioneller Daten. Cloudflare baut Branches als nicht indexierbare Vorschau und publiziert den verbundenen Branch `cloudflare-biottos`. Rollback im Cloudflare-Bereich Deployments über die vorherige Worker-Version. Danach den Produktionsbranch über einen Revert mit dem aktiven Stand abgleichen. [Cloudflare-Rollback](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/)
