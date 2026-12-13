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
    photo: {url: '/assets/presse-elgger-holzkochherd.jpeg', alt: 'Apfelsaft wird auf dem Holzkochherd von Biottos Lädeli eingekocht. Foto: Biottos Lädeli.', width: 1000, height: 1536, fromArticle: true},
    summary: 'Emanuela Manzari erzählt, wie aus der Essigtradition der Familie eine neue Spezialität entstand.'
  }
];

export const discoveryPages = {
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
