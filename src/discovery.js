const interests = [
  {
    id: 'kochen',
    label: 'Kochen',
    handle: 'apfelbalsamico',
    idea: 'Gib beim Anrichten einen Teelöffel Apfelbalsamico über geröstete Rüebli oder Kürbis. So kommen Süsse und Säure zur Geltung.',
    link: ['/blogs/aus-dem-laedeli/apfelbalsamico-fuenf-ideen', 'Fünf Ideen mit Apfelbalsamico'],
  },
  {
    id: 'salate',
    label: 'Salate',
    handle: 'apfelessig',
    idea: 'Für eine kleine Portion Salatsauce einen Teelöffel Thurgauer Apfelessig mit zwei Teelöffeln Öl und etwas Wasser verrühren. Danach nach deinem Geschmack abschmecken.',
    link: ['/blogs/aus-dem-laedeli/apfelessig-oder-apfelbalsamico', 'Apfelessig und Apfelbalsamico vergleichen'],
  },
  {
    id: 'desserts',
    label: 'Desserts',
    handle: 'birnel',
    idea: 'Lass einen kleinen Löffel Birnel über Naturjoghurt fliessen und streu nach Lust gehackte Nüsse darüber. So schmeckst du den eingekochten Birnensaft besonders gut.',
    link: ['/blogs/aus-dem-laedeli/birnel-vier-einfache-ideen', 'Vier Ideen mit Birnel'],
  },
  {
    id: 'geschenke',
    label: 'Geschenke',
    handle: 'thurgauer-choerbli',
    idea: 'Ein Mitbringsel zum Teilen. Im Thurgauer Chörbli stecken Birnenweggen, Tomatensauce sowie Birnen- und Apfelbalsamico.',
    link: ['/geschenkkoerbe', 'Alle Geschenkkörbe und Duos'],
  },
  {
    id: 'degustationen',
    label: 'Degustationen',
    handle: 'balsamico-duo',
    idea: 'Degustiere zu Hause. Gib auf zwei Stücke desselben Käses je ein paar Tropfen Apfel- und Birnen-Balsamico. Welcher passt besser zu deinem Käse?',
    link: ['#degustation', 'Degustation in Maischhausen'],
  },
  {
    id: 'genussmomente',
    label: 'Besondere Genussmomente',
    handle: 'sussmost',
    idea: 'Serviere unseren Thurgauer Süssmost gut gekühlt zum Apéro. Im Hoffilm siehst du, wie wir die Äpfel in unserer Mosterei pressen.',
    link: ['#ImagefilmHeading', 'Hoffilm ansehen'],
    tour: true,
  },
];

export function discovery(products, renderProduct) {
  const catalog = new Map(products.map(product => [product.handle, product]));
  const choices = interests.map(({ id, label, handle, idea, link: [href, linkText], tour }) => {
    const product = catalog.get(handle);
    const recommendation = product?.variants?.length
      ? renderProduct(product, { id, idea })
      : `<p class="discovery-idea">${idea}</p>`;
    return `<details class="discovery-choice" name="genusswelt"${id === 'kochen' ? ' open' : ''}>
      <summary>${label}</summary>
      <div class="discovery-panel">${recommendation}<a class="discovery-link" href="${href}">${linkText}</a>${tour ? '<a class="discovery-link" href="https://www.salisepp.ch/360/biottos/">Hof im 360°-Rundgang erkunden</a>' : ''}</div>
    </details>`;
  }).join('');

  return `<section class="discovery" id="genusswelt" aria-labelledby="GenussweltHeading">
    <div class="container discovery-inner">
      <header class="discovery-intro">
        <h2 id="GenussweltHeading">Deine Genusswelt</h2>
        <p>Wofür suchst du etwas?</p>
      </header>
      <div>${choices}</div>
    </div>
  </section>`;
}
