import {engraving} from './engravings.js';

export const BUSINESS_PATH = '/firmen-gastronomie';
export const PRESS_PATH = '/presse';
export const VINEGAR_GUIDES = {'de-CH': '/apfelessig-apfelbalsamico', en: '/en/apple-vinegar'};

export const pressReports = [
  {
    outlet: 'Thurgauer Zeitung / Tagblatt',
    title: 'Wie aus 33 Apfelsorten flüssiges Gold wird',
    date: '2026-12-11',
    dateLabel: '11. Dezember 2026',
    mirror: 'https://www.thurgauerzeitung.ch/ostschweiz/frauenfeld/essig-aus-dem-hinterthurgau-wie-aus-33-apfelsorten-fluessiges-gold-wird-ld.4283393',
    url: 'https://www.tagblatt.ch/ostschweiz/frauenfeld/essig-aus-dem-hinterthurgau-wie-aus-33-apfelsorten-fluessiges-gold-wird-ld.4283393',
    photo: {url: '/assets/biottos-josef-apfel-720.webp', alt: 'Josef Ignaz Zehnder mit einem Apfel und einer Flasche Apfelbalsamico im Lädeli', width: 720, height: 464},
    summary: 'Christoph Heer zeigt, wie die Familie Zehnder aus gereiftem Apfelessig und selbst eingekochtem Apfeldicksaft ihren Balsamico herstellt.'
  },
  {
    outlet: 'Elgger / Aadorfer Zeitung',
    title: 'Aus 33 Apfelsorten entsteht Thurgauer Balsamico',
    date: '2026-12-10',
    dateLabel: '10. Dezember 2026',
    url: 'https://elgger-zeitung.ch/aus-33-apfelsorten-entsteht-thurgauer-balsamico',
    photo: {url: '/assets/presse-josef-zwei-flaschen.jpg', alt: 'Josef Ignaz Zehnder mit zwei Flaschen neben dem Schild Bruchsch Essig?', width: 1600, height: 1059},
    summary: 'Emanuela Manzari erzählt, wie aus der Essigtradition der Familie eine neue Spezialität entstand.'
  }
];

export const discoveryPages = {
  '/firmengeschenke-thurgau': {
    title: 'Firmengeschenke aus dem Thurgau',
    description: 'Ein Dankeschön für Ihr Team, ein Gruss an Ihre Kundschaft oder ein Geschenk zur Schlüsselübergabe? In Maischhausen stellen wir Ihnen gerne eine Auswahl ',
    content: `<section class="container page-content bt-business"><div class="bt-heading"><h1>Firmengeschenke aus dem Thurgau</h1></div>
      <p>Ein Dankeschön für Ihr Team, ein Gruss an Ihre Kundschaft oder ein Geschenk zur Schlüsselübergabe? In Maischhausen stellen wir Ihnen gerne eine Auswahl aus unserem Hofladen vor.</p><h2>Drei Ideen für Ihr Budget</h2><ul><li><strong>Thurgauer Apfelharass · CHF 45</strong> – Apfelsaft, Apfelessig, Apfelbalsamico und gedörrte Zwetschgen.</li><li><strong>Thurgauer Chörbli · CHF 59</strong> – Birnenweggen, Birnenbalsamico, Tomatensauce und Apfelbalsamico.</li><li><strong>Thurgauer Festtags-Harass · CHF 89</strong> – Quittenpunsch, Birnensaft, Birnel, Brezeli und Apfelbalsamico.</li></ul><h2>Wie viele Menschen möchten Sie beschenken?</h2><p>Schreiben Sie uns die Stückzahl, das Budget pro Geschenk und den Wunschtermin. Teilen Sie uns auch mit, ob Sie die Geschenke abholen oder verschicken möchten. Eine persönliche Grusskarte und den Versand an einzelne Adressen prüfen wir gerne auf Anfrage.</p><p><a class="business-contact" href="/kontakt">Verfügbarkeit und Offerte anfragen</a></p>
      <p><a href="/firmen-gastronomie">Firmen &amp; Gastronomie</a></p></section>`
  },
  '/apfelbalsamico-manufakturen': {
    title: 'Apfelbalsamico für Käsereien und Manufakturen',
    description: 'Wie schmeckt Ihr reifster Käse mit einem Tropfen Apfelbalsamico? Als gelernter Milchtechnologe probiere ich diese Kombination am liebsten mit einem würz',
    content: `<section class="container page-content bt-business"><div class="bt-heading"><h1>Apfelbalsamico für Käsereien und Manufakturen</h1></div>
      <p>Wie schmeckt Ihr reifster Käse mit einem Tropfen Apfelbalsamico? Als gelernter Milchtechnologe probiere ich diese Kombination am liebsten mit einem würzigen Appenzeller.</p><p>Für einen ersten Vergleich teilen wir ein Stück Käse in drei Teile. Eines bleibt pur, zum zweiten geben wir Apfelbalsamico, zum dritten Birnenbalsamico. Welche Kombination würden Sie Ihren Kunden empfehlen?</p><h2>Eine Idee für Ihre Theke</h2><p>Aus Ihrem Favoriten könnte ein gemeinsames Geschenkset mit Käse und einer kleinen Flasche Balsamico werden. Auch für eine Pralinenfüllung, ein Dressing oder eine Glace besprechen wir gerne eine Testmenge.</p><p>Nennen Sie uns Ihre Anwendung, die gewünschte Menge und den geplanten Einsatztermin. Wir prüfen, was wir aus unserem Vorrat liefern können.</p><p><a class="business-contact" href="/kontakt">Mit Sepp eine Kostprobe besprechen</a> · <a href="/firmen-gastronomie">Zum Fachhandel</a></p>
      <p><a href="/firmen-gastronomie">Firmen &amp; Gastronomie</a></p></section>`
  },
  '/genussreise-maischhausen': {
    title: 'Vom Apfel zum Balsamico – zu Besuch in Maischhausen',
    description: 'Was unterscheidet Apfelessig von Apfelbalsamico? Bei «Thurgauer Gold» probieren Sie beide direkt nebeneinander. Sepp erzählt, wie die Äpfel aus dem Thur',
    content: `<section class="container page-content bt-business"><div class="bt-heading"><h1>Vom Apfel zum Balsamico – zu Besuch in Maischhausen</h1></div>
      <p>Was unterscheidet Apfelessig von Apfelbalsamico? Bei «Thurgauer Gold» probieren Sie beide direkt nebeneinander. Sepp erzählt, wie die Äpfel aus dem Thurgau ihren Weg in die Flasche finden und welche Rolle die Reifezeit spielt.</p><h2>Eine Stunde im Lädeli</h2><p>Wir beginnen mit Süssmost und lernen die Äpfel kennen. Dann vergleichen wir Duft, Säure und Süsse der beiden Proben. Zum Abschluss wählen Sie Ihre Lieblingskombination für die Küche zu Hause.</p><p>Sie möchten auch Schweizer Käse dazu probieren? Teilen Sie uns das bei Ihrer Anfrage mit. Wir klären den Aufpreis und allfällige Unverträglichkeiten vorab.</p><h2>Private Gruppe bis zehn Personen</h2><p>Grundangebot CHF 190 pro Gruppe. Schicken Sie uns zwei mögliche Termine und die Gruppengrösse. Wir bestätigen die Verfügbarkeit persönlich.</p><p><a class="business-contact" href="/kontakt">Hofbesuch unverbindlich anfragen</a></p>
      <p><a href="/firmen-gastronomie">Firmen &amp; Gastronomie</a></p></section>`
  },
  [BUSINESS_PATH]: {
    title: 'Thurgauer Spezialitäten für Firmen & Gastronomie',
    description: 'Firmengeschenke aus dem Thurgau zusammenstellen oder Essig und Balsamico für die Restaurantküche degustieren. Frag die Familie Zehnder in Maischhausen.',
    content: `<section class="container page-content bt-business">
      <div class="bt-heading"><h1>Für Firmen &amp; Gastronomie</h1></div>
      <nav aria-label="Angebote für Gruppen und Firmen"><ul><li><a href="/firmengeschenke-thurgau">Geschenke nach Budget</a></li><li><a href="/apfelbalsamico-manufakturen">Käsereien &amp; Manufakturen</a></li><li><a href="/genussreise-maischhausen">Hofbesuch mit Degustation</a></li></ul></nav>
      <section aria-label="Fachhandel" style="margin:1.5rem 0 2rem;padding:1.5rem;background:#f4f2ec;color:#183b31">
        <h2>Für den Fachhandel</h2>
        <p>Du möchtest unseren Apfelbalsamico ins Sortiment aufnehmen? Stelle ab sechs Flaschen deine eigene Mischung aus Sorten und Grössen zusammen.</p>
        <a class="business-contact" href="https://biottoslaedeli.myshopify.com/pages/fachhandel">Zum Händlerbereich →</a>
      </section>
      <div class="business-options">
        <section>
          ${engraving('gift')}
          <h2>Ein Dankeschön fürs Team</h2>
          <p>Vom Balsamico-Duo bis zum Thurgauer Apfelharass kannst du die <a href="/geschenkkoerbe">Geschenke im Shop</a> vergleichen oder ein <a href="/geschenk-konfigurator">eigenes Geschenk zusammenstellen</a>.</p>
          <p>Wie viele Personen möchtest du beschenken? Schreib uns die Stückzahl, dein Budget pro Geschenk und den gewünschten Termin.</p>
          <a class="business-contact" href="mailto:biottoslaedeli@gmail.com?subject=Anfrage%20Firmengeschenke">Firmengeschenke anfragen</a>
        </section>
        <section>
          ${engraving('bottle')}
          <h2>Essig für deine Küche</h2>
          <p>Ein paar Tropfen <a href="/produkte/apfelbalsamico">Apfelbalsamico</a> zu gereiftem Käse oder <a href="/produkte/apfelessig">Apfelessig</a> für die Haussauce? Probiere unsere Sorten in Maischhausen.</p>
          <p>Erzähl uns, welches Gericht du planst, welche Menge du brauchst und wann du für eine Degustation vorbeikommen möchtest.</p>
          <a class="business-contact" href="mailto:biottoslaedeli@gmail.com?subject=Gastronomie%20und%20Degustation">Degustation anfragen</a>
        </section>
      </div>
      <p>Du erreichst uns auch telefonisch unter <a href="tel:+41523653658">052 365 36 58</a>. Hier findest du <a href="/firmengeschenke">Details zu Firmengeschenken</a> und die <a href="/kontakt">Adresse und Öffnungszeiten</a>.</p>
    </section>`
  },
  [PRESS_PATH]: {
    title: 'Presse und Medienberichte',
    description: 'Zwei regionale Zeitungen berichten über Biottos Lädeli, die Familie Zehnder und den Apfelbalsamico aus 33 Apfelsorten. Mit Links zu den Originalberichten.',
    content: `<section class="container page-content editorial">
      <h1>Biottos Lädeli in der Presse</h1>
      <p>Zwei regionale Zeitungen berichten über die Familie Zehnder in Maischhausen und ihren Apfelbalsamico aus 33 Thurgauer Apfelsorten.</p>
      ${pressReports.map(report => `<article>
        <h2>${report.title}</h2>
        <p>${report.outlet} · <time datetime="${report.date}">${report.dateLabel}</time></p>
        <p>${report.summary}</p>
        <p><a href="${report.url}">Originalbericht in der ${report.outlet} lesen</a></p>
      </article>`).join('')}
      <h2>Medienkontakt</h2>
      <p>Für Rückfragen und Bildanfragen erreichst du uns über die <a href="/kontakt">Kontaktseite von Biottos Lädeli</a>. Mehr zur Herstellung steht in unserem Journalbeitrag <a href="/blogs/aus-dem-laedeli/was-in-unserem-apfelbalsamico-steckt">Was in unserem Apfelbalsamico steckt</a>.</p>
    </section>`
  },
  [VINEGAR_GUIDES['de-CH']]: {
    title: 'Apfelessig und Apfelbalsamico aus dem Thurgau',
    description: 'Thurgauer Apfelessig und Apfelbalsamico aus 33 Apfelsorten direkt bei der Familie Zehnder kaufen. Verwendung, Herkunft, Abholung und Versand in der Schweiz.',
    alternates: VINEGAR_GUIDES,
    content: `<section class="container page-content editorial">
      <h1>Apfelessig und Apfelbalsamico aus dem Thurgau</h1>
      <p>Die Familie Zehnder stellt in Maischhausen bei Aadorf Apfelessig und Apfelbalsamico her. Beides findest du direkt bei Biottos Lädeli in Guntershausen oder in unserem Onlineshop.</p>
      <h2>Welcher Essig passt zu deinem Gericht?</h2>
      <p><a href="/produkte/apfelessig">Apfelessig</a> bringt frische Säure in Salatsaucen und Marinaden. <a href="/produkte/apfelbalsamico">Apfelbalsamico</a> passt mit seiner fruchtigen Süsse zu Käse, Ofengemüse oder als letzter Schliff auf dem Teller. Im Journal findest du <a href="/blogs/aus-dem-laedeli/apfelbalsamico-fuenf-ideen">fünf Ideen für die Küche</a>.</p>
      <h2>Was steckt im Apfelbalsamico?</h2>
      <p>Für den Apfelbalsamico verwendet die Familie 33 Thurgauer Apfelsorten. Sie verbindet eigenen, rund drei Jahre gereiften Apfelessig mit eingekochtem Süssmost. <a href="/presse">Zwei regionale Zeitungen</a> haben über die Herstellung berichtet.</p>
      <h2>Wo kann ich kaufen oder abholen?</h2>
      <p>Biottos Lädeli findest du an der Hauptstrasse 90, 8357 Guntershausen (Maischhausen, Gemeinde Aadorf). Du kannst online bestellen, innerhalb der Schweiz liefern lassen oder deine Bestellung vor Ort abholen. Die Produktseiten zeigen die verfügbaren Gebinde und Preise. Wenn du ein Mitbringsel suchst, findest du im Shop auch <a href="/geschenkkoerbe">Thurgauer Geschenkkörbe und Geschenksets</a>.</p>
      <p><a href="/kontakt">Kontakt und Abholzeiten</a> · <a href="${VINEGAR_GUIDES.en}" hreflang="en" lang="en">Read in English</a></p>
    </section>`
  },
  [VINEGAR_GUIDES.en]: {
    title: 'Swiss apple cider vinegar and apple balsamic',
    description: 'Discover Swiss apple cider vinegar and apple balsamic made by the Zehnder family in Thurgau. How to use each vinegar, buy online or collect at the farm shop.',
    language: 'en',
    alternates: VINEGAR_GUIDES,
    content: `<section class="container page-content editorial">
      <h1>Swiss apple cider vinegar and apple balsamic from Thurgau</h1>
      <p>The Zehnder family makes apple cider vinegar and apple balsamic vinegar in Maischhausen near Aadorf, in eastern Switzerland. You can buy both directly from Biottos Lädeli, their farm shop in Guntershausen, or order through their online shop.</p>
      <h2>Which vinegar should I choose?</h2>
      <p><a href="/produkte/apfelessig" hreflang="de-CH">Apple cider vinegar</a> adds a bright acidity to dressings and marinades. <a href="/produkte/apfelbalsamico" hreflang="de-CH">Apple balsamic vinegar</a> has a fruity sweetness that goes well with cheese and roasted vegetables. Try a few drops just before serving.</p>
      <h2>What goes into the apple balsamic?</h2>
      <p>The family uses 33 varieties of apple from Thurgau. They blend their own apple cider vinegar, aged for around three years, with reduced sweet apple juice. You can find the original newspaper reports on our <a href="/presse" hreflang="de-CH">press page in German</a>.</p>
      <h2>Can I order online or collect in person?</h2>
      <p>We ship within Switzerland. You can also order online and collect from Biottos Lädeli at Hauptstrasse 90, 8357 Guntershausen (Maischhausen, municipality of Aadorf). The German product pages show the available bottle sizes and prices. The shop also offers <a href="/geschenkkoerbe" hreflang="de-CH">gift baskets and sets from Thurgau</a>.</p>
      <p><a href="/kontakt" hreflang="de-CH">Contact and collection hours</a> · <a href="${VINEGAR_GUIDES['de-CH']}" hreflang="de-CH" lang="de-CH">Auf Deutsch lesen</a></p>
    </section>`
  }
};
