# Biottos Lädeli · Modern Minimal Luxury B

Freigegeben am 15. Dezember 2026 für die private technische Umsetzung der Produktkarten. Die Veröffentlichung braucht eine separate ausdrückliche Freigabe. Das Sortiment nutzt die eigenständige Node-Storefront unter der Schweizer Domain. Shopify liefert Katalog, Preise, Bilder, Verfügbarkeit, Warenkorb und Checkout.

## Gestaltung

Die Originalaufnahme bekommt die grösste Fläche. Darunter folgen Name, konkret gewähltes Gebinde, CHF-Preis und die schwarze Kaufaktion. Hinweise zur Verwendung und aufklappbare Geschenkdetails kommen danach. Die umgebenden redaktionellen Texte behalten ihre eigene Typografie.

| Bereich | Regel |
|---|---|
| Farben | Obsidian #090D0C für Preis, Titel und Kaufaktion. Weiss #FFFFFF, neutrales Grau #505754 für Zusatzinformationen. Grün #183B31 kennzeichnet eine gewählte Geschenkposition. |
| Typografie | Lokal eingebundene Instrument Sans, Gewichte 400 bis 700, mit Arial als Ersatz. Titel 16 bis 27 px nach Kartenbreite, Preis 13 bis 21 px. |
| Raster | 12 bis 26 px Spaltenabstand. Bis 620 px zwei Karten, unter 320 px eine. Einzelne Empfehlungen mittig. Bei Kartenbreiten bis 339 px kommt der Kaufbutton in eine eigene Zeile. |
| Foto | Rundung 12 bis 16 px, neutraler Verlauf. Normale Aufnahmen vollständig einpassen. Nur bei geprüften Flaschenbildern darf der weisse Rand reduziert werden. Vergrösserung zeigt das Original. |
| Aktion | Pillenform mit mindestens 44 px Höhe. Hover #303735. Deaktiviert mit gut lesbarem Status. Keine farbigen Verkaufsrahmen oder Schatten. |
| Fokus und Fehler | 3 px Fokus in #145C86. Tab, Enter und Escape unterstützen. Fehlertext mit role="alert" im Formular lassen. Inhalt und Bedienelemente nicht abschneiden. |
| Bewegung | Farbwechsel bis 180 ms. Foto auf Geräten mit Maus maximal um 2,5 % in 230 ms vergrössern. Reduzierte Bewegung respektieren. |

Die verbindlichen Variablen stehen oben in `public/assets/product-card.css`. Dieselben Kaufstile gelten auf der Detailseite und für die Warenkorbaktionen. Das Markenlogo, redaktionelle Textlinks, Hinweistexte und Fehlermeldungen bleiben eigenständig.

## Schnittstelle

`src/render.js` stellt `card(product, options)` bereit. Das Produkt kommt aus `store.catalog()`. Die Präsentation hat einen einzigen Eigentümer in `src/product-card.js`. Gemeinsame Bildwahl, Preisformatierung und Optionen liegen in `src/catalog-ui.js` und `src/gallery.js`. Browserlogik und Warenkorb-Integration bleiben in `public/assets/app.js`.

```js
const recommendation = card(product, {
  context: 'empfehlung-herbst',
  heading: 3,
  copy: editorialRecommendation
})
```

Für mehrfach angezeigte Artikel pro Seite unterschiedliche Kontextkennungen verwenden. `copy` ist Text. Rohes HTML ist nur aus den internen, geprüften Geschenkfunktionen zulässig. Die Produktseite erhält die numerische Varianten-ID. Shopify entscheidet über Verfügbarkeit und Preis. Ein fehlender Preis ergibt eine Anfrage oder einen gesperrten Kauf. Eine nicht verfügbare Grösse darf nicht still ersetzt werden. Variantenbilder ohne exakt passende Grösse müssen einen sichtbaren Hinweis tragen.

Der Geschenk-Konfigurator behält das gemeinsame Formular, die Grusskarte und die Mehrfachauswahl. Die Auswahl ersetzt nur dort den Einzelkauf. Beim Wechsel muss das Foto zusammen mit Preis, Gebinde und Link wechseln. Die reine Flaschenansicht im Dialog dient der Vergrösserung. Warenkorbzeilen und Produktdetailgalerie sind keine Produktkarten.

## Journal und Marketing

Für neue Beiträge nur redaktionellen Inhalt in `body` eintragen. Die Kaufauswahl als strukturiertes Feld `purchase` im Artikeldatensatz ablegen. Eine feste Grösse passt nur zu einem eindeutigen Shopify-Gebinde.

```json
{
  "purchase": [
    { "handle": "apfelessig", "size": "100 ml" },
    { "handle": "apfelbalsamico", "size": "100 ml" }
  ]
}
```

Ohne `size` zeigt die Komponente die verfügbaren Varianten zur Auswahl. Pro Artikel einen Eintrag je Produkt verwenden. Keine Preise, Bilder, CSS-Klassen, Styles, Formulare oder Warenkorb-URLs in diese Auswahl schreiben. Die historischen Felder `title` und `image` sind für bestehende Archivdaten toleriert. Kaufdaten stammen aus dem aktuellen Katalog. `articlePurchase` erzeugt die Anker `journal-buy-<handle>`. Bei fehlender oder uneindeutiger Grösse erscheint ein Link zur Produktauswahl.

`src/blog-content.json` ist ein redaktioneller Stand. Neue Shopify-Artikel benötigen weiterhin eine kontrollierte Übernahme. Beim Import bestehende Kauf-HTML-Blöcke durch geprüfte `purchase`-Einträge ersetzen. Ein Live-Abgleich mit Shopify schreibt keine Artikel zurück.
