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

import {book} from './sortenbuch.js';
export const discoveryPages = {
  '/bildnachweise': {
    title: 'Bildnachweise der Genusswelt',
    description: 'Fotos der Schweizer Käsesorten bei Biottos Lädeli mit Urheberangaben, Originalen und Lizenzen.',
    content: `<article class="container" style="max-width:48rem;margin:3rem auto;padding-inline:1.25rem;box-sizing:border-box">
      <a href="/pages/genusswelt">← Zur Genusswelt</a>
      <h1 style="font-size:clamp(1.7rem,5vw,2.6rem)">Bildnachweise</h1>
      <h2 style="font-size:1.15rem">Schweizer Käse</h2>
      <ul style="list-style:none;padding:0;line-height:1.65;color:#30483d;font-size:max(14px,.875rem);overflow-wrap:anywhere">
        <li style="border-bottom:1px solid #dde5de;padding:.75rem 0"><a style="font:inherit;color:inherit;text-decoration:underline;text-underline-offset:3px" href="https://commons.wikimedia.org/wiki/File:Appenzeller_(cheese).jpg">Appenzeller · Jon Sullivan</a> (gemeinfrei)</li>
        <li style="border-bottom:1px solid #dde5de;padding:.75rem 0"><a style="font:inherit;color:inherit;text-decoration:underline;text-underline-offset:3px" href="https://commons.wikimedia.org/wiki/File:Emmentaler.jpg">Emmentaler · Dominik Hundhammer</a> · <a style="font:inherit;color:inherit;text-decoration:underline;text-underline-offset:3px" href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a></li>
        <li style="border-bottom:1px solid #dde5de;padding:.75rem 0"><a style="font:inherit;color:inherit;text-decoration:underline;text-underline-offset:3px" href="https://commons.wikimedia.org/wiki/File:Zigerbr%C3%BCt.jpg">Glarner Schabziger · Flyout</a> (<a style="font:inherit;color:inherit;text-decoration:underline;text-underline-offset:3px" href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>)</li>
        <li style="border-bottom:1px solid #dde5de;padding:.75rem 0"><a style="font:inherit;color:inherit;text-decoration:underline;text-underline-offset:3px" href="https://commons.wikimedia.org/wiki/File:Etivaz.jpg">L’Etivaz AOP · Guy Waterval</a> (<a style="font:inherit;color:inherit;text-decoration:underline;text-underline-offset:3px" href="https://creativecommons.org/licenses/by-sa/3.0">CC BY-SA 3.0</a>)</li>
        <li style="border-bottom:1px solid #dde5de;padding:.75rem 0"><a style="font:inherit;color:inherit;text-decoration:underline;text-underline-offset:3px" href="https://commons.wikimedia.org/wiki/File:20150125_Le_Gruy%C3%A8re_AOP_R%C3%A9serve_-_Der_Schweizer_-_WikiLovesCheese_Vienna_8836.jpg">Le Gruyère AOP · Ailura</a> (<a style="font:inherit;color:inherit;text-decoration:underline;text-underline-offset:3px" href="https://creativecommons.org/licenses/by-sa/3.0/at/deed.en">CC BY-SA 3.0 at</a>)</li>
        <li style="border-bottom:1px solid #dde5de;padding:.75rem 0"><a style="font:inherit;color:inherit;text-decoration:underline;text-underline-offset:3px" href="https://commons.wikimedia.org/wiki/File:Sbrinz.jpg">Sbrinz AOP · Mussklprozz at German Wikipedia</a> (<a style="font:inherit;color:inherit;text-decoration:underline;text-underline-offset:3px" href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>)</li>
        <li style="border-bottom:1px solid #dde5de;padding:.75rem 0"><a style="font:inherit;color:inherit;text-decoration:underline;text-underline-offset:3px" href="https://commons.wikimedia.org/wiki/File:Tilsiter_vert.JPG">Schweizer Tilsiter · Softenpoche</a> (<a style="font:inherit;color:inherit;text-decoration:underline;text-underline-offset:3px" href="https://creativecommons.org/licenses/by-sa/4.0">CC BY-SA 4.0</a>)</li>
        <li style="border-bottom:1px solid #dde5de;padding:.75rem 0"><a style="font:inherit;color:inherit;text-decoration:underline;text-underline-offset:3px" href="https://commons.wikimedia.org/wiki/File:Girolle_tete_de_moine.jpg">Tête de Moine AOP · PY. Stucki</a> (<a style="font:inherit;color:inherit;text-decoration:underline;text-underline-offset:3px" href="https://creativecommons.org/licenses/by-sa/1.0">CC BY-SA 1.0</a>)</li>
        <li style="border-bottom:1px solid #dde5de;padding:.75rem 0"><a style="font:inherit;color:inherit;text-decoration:underline;text-underline-offset:3px" href="https://commons.wikimedia.org/wiki/File:Tomme-IMG_5359.JPG">Tomme Vaudoise · Rama</a> (<a style="font:inherit;color:inherit;text-decoration:underline;text-underline-offset:3px" href="https://creativecommons.org/licenses/by-sa/3.0/fr/deed.en">CC BY-SA 3.0 fr</a>)</li>
        <li style="border-bottom:1px solid #dde5de;padding:.75rem 0"><a style="font:inherit;color:inherit;text-decoration:underline;text-underline-offset:3px" href="https://commons.wikimedia.org/wiki/File:VF_mi-sal%C3%A92.JPG">Vacherin Fribourgeois AOP · Guy Waterval</a> (<a style="font:inherit;color:inherit;text-decoration:underline;text-underline-offset:3px" href="https://creativecommons.org/licenses/by-sa/4.0">CC BY-SA 4.0</a>)</li>
        <li style="border-bottom:1px solid #dde5de;padding:.75rem 0"><a style="font:inherit;color:inherit;text-decoration:underline;text-underline-offset:3px" href="https://commons.wikimedia.org/wiki/File:Vacherin_Mont_d%27OR1.JPG">Vacherin Mont-d’Or AOP · Guy Waterval</a> (<a style="font:inherit;color:inherit;text-decoration:underline;text-underline-offset:3px" href="https://creativecommons.org/licenses/by-sa/4.0">CC BY-SA 4.0</a>)</li>
        <li style="border-bottom:1px solid #dde5de;padding:.75rem 0"><a style="font:inherit;color:inherit;text-decoration:underline;text-underline-offset:3px" href="https://commons.wikimedia.org/wiki/File:Raclette_20190720_1256.jpg">Walliser Raclette AOP · Ka23 13</a> (<a style="font:inherit;color:inherit;text-decoration:underline;text-underline-offset:3px" href="https://creativecommons.org/licenses/by-sa/4.0">CC BY-SA 4.0</a>)</li>
      </ul></article>`
  },
  '/pages/genusswelt': {
    title: 'Welcher Essig passt zu welchem Käse? | Biottos Genusswelt',
    description: 'Zwölf Schweizer Käse von Appenzeller bis Tête de Moine mit Apfel- oder Birnen-Balsamico kombinieren. Mit Rezepten für zwei und Tipps zur Käseplatte.',
    content: `<article class="container journal-article">
      <nav class="breadcrumbs" aria-label="Brotkrumennavigation"><a href="/">Startseite</a> / Biottos Genusswelt</nav>
      <header class="journal-intro"><p class="journal-kicker">Biottos Genusswelt · Käse und Balsamico</p><h1>Zwölf Käse. Zwei Balsamicos.</h1><p class="journal-deck">Probier den Käse zuerst pur, dann mit einem Tropfen Balsamico. Welches Aroma bleibt am längsten?</p></header>
      <div class="journal-body"><p><strong>Zu Apfelbalsamico</strong><br><a href="/pages/emmentaler-kaese-balsamico">Emmentaler AOP</a> · <a href="/pages/tete-de-moine-balsamico">Tête de Moine AOP</a> · <a href="/pages/vacherin-fribourgeois-balsamico">Vacherin Fribourgeois AOP</a> · <a href="/pages/schweizer-tilsiter-balsamico">Schweizer Tilsiter</a> · <a href="/pages/walliser-raclette-balsamico">Walliser Raclette AOP</a> · <a href="/pages/glarner-schabziger-balsamico">Glarner Schabziger</a></p>
      <p><strong>Zu Birnen-Balsamico</strong><br><a href="/pages/appenzeller-kaese-balsamico">Appenzeller®</a> · <a href="/pages/gruyere-balsamico">Le Gruyère AOP</a> · <a href="/pages/sbrinz-balsamico">Sbrinz AOP</a> · <a href="/pages/vacherin-mont-d-or-balsamico">Vacherin Mont-d’Or AOP</a> · <a href="/pages/etivaz-balsamico">L’Etivaz AOP</a> · <a href="/pages/tomme-vaudoise-balsamico">Tomme Vaudoise</a></p></div>
      <div class="journal-grid">
        <article class="journal-card"><a class="journal-photo" href="/pages/gruyere-balsamico"><img loading="eager" src="https://cdn.shopify.com/s/files/1/0967/9559/0922/files/20150125_Le_Gruy_C3_A8re_AOP_R_C3_A9serve_-_Der_Schweizer_-_WikiLovesCheese_Vienna_8836.jpg?v=1797897872&amp;width=960" width="4114" height="2743" alt="Gruyère AOP Réserve mit körniger Rinde"></a><div class="journal-card-copy"><p class="journal-kicker">Birnen-Balsamico</p><h2><a href="/pages/gruyere-balsamico">Le Gruyère AOP</a></h2><p>Mit Birne und Thymian</p><a class="journal-read" href="/pages/gruyere-balsamico">Zu Le Gruyère AOP →</a></div></article>
        <article class="journal-card"><a class="journal-photo" href="/pages/tete-de-moine-balsamico"><img loading="eager" src="https://cdn.shopify.com/s/files/1/0967/9559/0922/files/Girolle_tete_de_moine.jpg?v=1797897803&amp;width=960" width="720" height="480" alt="Eine Girolle schabt eine Rosette vom Tête de Moine"></a><div class="journal-card-copy"><p class="journal-kicker">Apfelbalsamico</p><h2><a href="/pages/tete-de-moine-balsamico">Tête de Moine AOP</a></h2><p>Rosetten auf Apfel</p><a class="journal-read" href="/pages/tete-de-moine-balsamico">Zu Tête de Moine AOP →</a></div></article>
        <article class="journal-card"><a class="journal-photo" href="/pages/sbrinz-balsamico"><img loading="lazy" src="https://cdn.shopify.com/s/files/1/0967/9559/0922/files/Sbrinz.jpg?v=1797897803&amp;width=960" width="620" height="564" alt="Stücke von fünf Jahre gereiftem Sbrinz auf einem Holzbrett"></a><div class="journal-card-copy"><p class="journal-kicker">Birnen-Balsamico</p><h2><a href="/pages/sbrinz-balsamico">Sbrinz AOP</a></h2><p>Möckli mit Baumnüssen</p><a class="journal-read" href="/pages/sbrinz-balsamico">Zu Sbrinz AOP →</a></div></article>
        <article class="journal-card"><a class="journal-photo" href="/pages/vacherin-fribourgeois-balsamico"><img loading="lazy" src="https://cdn.shopify.com/s/files/1/0967/9559/0922/files/VF_mi-sal_C3_A92.jpg?v=1797897860&amp;width=960" width="5184" height="3456" alt="Vacherin Fribourgeois im Anschnitt"></a><div class="journal-card-copy"><p class="journal-kicker">Apfelbalsamico</p><h2><a href="/pages/vacherin-fribourgeois-balsamico">Vacherin Fribourgeois AOP</a></h2><p>Lauchcroûtons mit Vacherin</p><a class="journal-read" href="/pages/vacherin-fribourgeois-balsamico">Zu Vacherin Fribourgeois AOP →</a></div></article>
        <article class="journal-card"><a class="journal-photo" href="/pages/vacherin-mont-d-or-balsamico"><img loading="lazy" src="https://cdn.shopify.com/s/files/1/0967/9559/0922/files/Vacherin_Mont_d_27OR1.jpg?v=1797897862&amp;width=960" width="5184" height="3456" alt="Vacherin Mont-d’Or auf einer dunklen Platte"></a><div class="journal-card-copy"><p class="journal-kicker">Birnen-Balsamico</p><h2><a href="/pages/vacherin-mont-d-or-balsamico">Vacherin Mont-d’Or AOP</a></h2><p>Warme Kartoffeln und Birne</p><a class="journal-read" href="/pages/vacherin-mont-d-or-balsamico">Zu Vacherin Mont-d’Or AOP →</a></div></article>
        <article class="journal-card"><a class="journal-photo" href="/pages/schweizer-tilsiter-balsamico"><img loading="lazy" src="https://cdn.shopify.com/s/files/1/0967/9559/0922/files/Tilsiter_vert.jpg?v=1797897823&amp;width=960" width="5184" height="3456" alt="Milder Schweizer Tilsiter mit grüner Etikette"></a><div class="journal-card-copy"><p class="journal-kicker">Apfelbalsamico</p><h2><a href="/pages/schweizer-tilsiter-balsamico">Schweizer Tilsiter</a></h2><p>Knackiger Käsesalat</p><a class="journal-read" href="/pages/schweizer-tilsiter-balsamico">Zu Schweizer Tilsiter →</a></div></article>
        <article class="journal-card"><a class="journal-photo" href="/pages/walliser-raclette-balsamico"><img loading="lazy" src="https://cdn.shopify.com/s/files/1/0967/9559/0922/files/Raclette_20190720_1256.jpg?v=1797897804&amp;width=960" width="3641" height="2048" alt="Raclette am offenen Feuer im Wallis"></a><div class="journal-card-copy"><p class="journal-kicker">Apfelbalsamico</p><h2><a href="/pages/walliser-raclette-balsamico">Walliser Raclette AOP</a></h2><p>Mit Apfel und roten Zwiebeln</p><a class="journal-read" href="/pages/walliser-raclette-balsamico">Zu Walliser Raclette AOP →</a></div></article>
        <article class="journal-card"><a class="journal-photo" href="/pages/glarner-schabziger-balsamico"><img loading="lazy" src="https://cdn.shopify.com/s/files/1/0967/9559/0922/files/Zigerbr_C3_BCt.jpg?v=1797897803&amp;width=960" width="768" height="1024" alt="Zigerbrüt mit Glarner Schabziger"></a><div class="journal-card-copy"><p class="journal-kicker">Apfelbalsamico</p><h2><a href="/pages/glarner-schabziger-balsamico">Glarner Schabziger</a></h2><p>Zigerbrüt mit Radiesli</p><a class="journal-read" href="/pages/glarner-schabziger-balsamico">Zu Glarner Schabziger →</a></div></article>
        <article class="journal-card"><a class="journal-photo" href="/pages/etivaz-balsamico"><img loading="lazy" src="https://cdn.shopify.com/s/files/1/0967/9559/0922/files/Etivaz.jpg?v=1797897806&amp;width=960" width="5184" height="3456" alt="L’Etivaz mit Naturrinde auf einer Schieferplatte"></a><div class="journal-card-copy"><p class="journal-kicker">Birnen-Balsamico</p><h2><a href="/pages/etivaz-balsamico">L’Etivaz AOP</a></h2><p>Mit Dörrbirne und Roggenbrot</p><a class="journal-read" href="/pages/etivaz-balsamico">Zu L’Etivaz AOP →</a></div></article>
        <article class="journal-card"><a class="journal-photo" href="/pages/tomme-vaudoise-balsamico"><img loading="lazy" src="https://cdn.shopify.com/s/files/1/0967/9559/0922/files/Tomme-IMG_5359.jpg?v=1797897806&amp;width=960" width="5616" height="3744" alt="Tomme Vaudoise zur Degustation an den Swiss Cheese Awards"></a><div class="journal-card-copy"><p class="journal-kicker">Birnen-Balsamico</p><h2><a href="/pages/tomme-vaudoise-balsamico">Tomme Vaudoise</a></h2><p>Nüsslisalat mit Birne</p><a class="journal-read" href="/pages/tomme-vaudoise-balsamico">Zu Tomme Vaudoise →</a></div></article>
      </div>
      <section class="journal-article-header"><a href="/pages/appenzeller-kaese-balsamico"><img src="https://cdn.shopify.com/s/files/1/0967/9559/0922/files/Appenzeller__cheese.jpg?v=1797897110" alt="Appenzeller am Stück mit rot-blauer Rindenetikette und dünnen Käsescheiben" width="1024" height="768" decoding="async"></a><div><p class="journal-kicker">01 · Würzig und fruchtig</p><h2>Appenzeller® mit Birne</h2><p>Die Birne bringt Süsse, die Baumnuss eine feine Bitterkeit. Ein Tropfen Birnen-Balsamico verbindet beides mit der Würze des Käses.</p><a href="/pages/appenzeller-kaese-balsamico">Zum Appenzeller-Apéro →</a></div></section><section class="journal-article-header"><a href="/pages/emmentaler-kaese-balsamico"><img src="https://cdn.shopify.com/s/files/1/0967/9559/0922/files/Emmentaler.jpg?v=1797897110" alt="Schweizer Emmentaler mit grossen runden Löchern und goldener Rinde" width="948" height="800" decoding="async"></a><div><p class="journal-kicker">02 · Mild und nussig</p><h2>Emmentaler AOP mit Apfel</h2><p>Knackiger Apfel, geröstete Haselnüsse und ein Tropfen Apfelbalsamico auf warmem Ruchbrot lassen der feinen Nussnote des Käses Platz.</p><a href="/pages/emmentaler-kaese-balsamico">Zu den Emmentaler-Schnitten →</a></div></section>
      <div class="journal-body">
        <h2>Welcher Essig passt zu welchem Käse?</h2>
        <p>Zu mildem Emmentaler AOP empfehlen wir Apfelbalsamico auf einem Apfelschnitz. Zu würzigem Appenzeller® passt ein Tropfen Birnen-Balsamico auf einer Baumnuss. Für frischen Ziegenkäse auf Salat eignet sich Apfelessig in der Sauce.</p>
        <h3>Und wenn der Käse länger gereift ist?</h3><p>Probier ein kleines Stück pur. Schmeckst du vor allem Salz, leg eine Scheibe reife Birne dazu. Bleibt ein cremiger Film am Gaumen, probier stattdessen einen säuerlichen Apfel. Gib erst beim dritten Bissen Balsamico auf die Frucht. So merkst du, was der Essig verändert.</p>
        <p><a href="/essigakademie#gericht">Welcher Essig passt zu Salat und warmen Gerichten?</a> · <a href="/apfelessig-apfelbalsamico">Schweizer Apfelbalsamico auswählen</a></p>
        <h2>Vom Käsekessi zum Obstgarten</h2><p>Sepp Zehnder ist Milchtechnologe EFZ und hat selbst Appenzeller® und Emmentaler hergestellt. Heute macht er bei Biottos Lädeli in Maischhausen Balsamico. In der Genusswelt verbindet er beides.</p>
        <p>Für den nächsten Vergleich schneidest du zwei verschiedene Äpfel auf. Probiere zuerst einen säuerlichen, dann einen süssen Schnitz zum gleichen Stück Käse. Welche Sorte lässt dem Käse mehr Platz?</p>
        <p><a href="/sortenbuch">Thurgauer Äpfel im Sortenarchiv entdecken&nbsp;→</a></p>
        
      </div>
    </article>`
  },
  '/pages/gruyere-balsamico': {
    title: 'Was passt zu Le Gruyère AOP? Birnen-Balsamico & Tipps',
    description: 'Zu Gruyère passen Birnen-Balsamico, eine feste Birne und ein Hauch Thymian. Besonders fein auf geröstetem Baumnussbrot.',
    content: `<article class="container journal-article">
      <nav class="breadcrumbs" aria-label="Brotkrumennavigation"><a href="/">Startseite</a> / <a href="/pages/genusswelt">Biottos Genusswelt</a></nav>
      <header class="journal-article-header">
        <div><p class="journal-kicker">Schweizer Käse · 03</p><h1>Was passt zu Le Gruyère AOP?</h1><p class="journal-deck">Zu Gruyère passen Birnen-Balsamico, eine feste Birne und ein Hauch Thymian. Besonders fein auf geröstetem Baumnussbrot.</p></div>
        <div><img loading="eager" src="https://cdn.shopify.com/s/files/1/0967/9559/0922/files/20150125_Le_Gruy_C3_A8re_AOP_R_C3_A9serve_-_Der_Schweizer_-_WikiLovesCheese_Vienna_8836.jpg?v=1797897872&amp;width=960" width="4114" height="2743" alt="Gruyère AOP Réserve mit körniger Rinde"></div>
      </header>
      <div class="journal-body">
        <h2>Wie viel Frucht verträgt Gruyère?</h2><p>Der würzige Gruyère braucht wenig Begleitung. Schneide die Birne dünner als den Käse. So nimmt sie ihm beim Kauen nicht den Platz, und die Säure erreicht dich erst beim zweiten Bissen.</p>
        <p class="journal-kicker">Für zwei Personen</p><h2>Baumnussbrot mit Gruyère</h2>
        <p>Röste zwei Scheiben Baumnussbrot trocken in der Pfanne. Lass sie kurz ausdampfen und teile sie in je drei Stücke.</p><p>Verteile 70 g Gruyère und sechs dünne Birnenscheiben darauf. Setze auf jede Birne einen kleinen Tropfen Birnen-Balsamico.</p>
        <h2>Beim Degustieren</h2><p>Reibe ein Blatt Thymian zwischen den Fingern und gib es nur auf die Hälfte der Brote. Welche Variante lässt den Käse länger nachklingen?</p>
        <p>Aus Maischhausen · <a href="/produkte/birnen-balsamico">Birnen-Balsamico von Biottos Lädeli</a></p>
        <p>Weiterprobieren · <a href="/pages/sbrinz-balsamico">Sbrinz AOP</a> oder <a href="/pages/appenzeller-kaese-balsamico">Appenzeller®</a></p>
        <p><small><a href="https://www.schweizerkaese.ch/unser-schweizer-kaese/cheesefinder/detail/le-gruyere-aop-classic">Sorteninformationen · Schweizer Käse</a></small></p>
        <p class="journal-back"><a href="/pages/genusswelt">← Alle zwölf Käse entdecken</a></p>
      </div>
    </article>`
  },
  '/pages/tete-de-moine-balsamico': {
    title: 'Was passt zu Tête de Moine AOP? Apfelbalsamico & Tipps',
    description: 'Zu Tête de Moine empfehlen wir Apfelbalsamico auf hauchdünnen Apfelscheiben. Die geschabten Rosetten bleiben dabei luftig.',
    content: `<article class="container journal-article">
      <nav class="breadcrumbs" aria-label="Brotkrumennavigation"><a href="/">Startseite</a> / <a href="/pages/genusswelt">Biottos Genusswelt</a></nav>
      <header class="journal-article-header">
        <div><p class="journal-kicker">Schweizer Käse · 04</p><h1>Was passt zu Tête de Moine AOP?</h1><p class="journal-deck">Zu Tête de Moine empfehlen wir Apfelbalsamico auf hauchdünnen Apfelscheiben. Die geschabten Rosetten bleiben dabei luftig.</p></div>
        <div><img loading="eager" src="https://cdn.shopify.com/s/files/1/0967/9559/0922/files/Girolle_tete_de_moine.jpg?v=1797897803&amp;width=960" width="720" height="480" alt="Eine Girolle schabt eine Rosette vom Tête de Moine"></div>
      </header>
      <div class="journal-body">
        <h2>Wohin mit dem Balsamico?</h2><p>Eine Girolle schabt den Halbhartkäse aus dem Jura zu feinen Rosetten. Zwischen den Falten bleibt viel Luft. Giesst du den Balsamico darüber, fallen die zarten Ränder schnell zusammen. Würze deshalb nur die Unterlage.</p>
        <p class="journal-kicker">Für zwei Personen</p><h2>Sechs kleine Apfelblüten</h2>
        <p>Schneide aus der Mitte eines festen Apfels sechs dünne Scheiben. Entferne das Kerngehäuse und tupfe die Schnittflächen trocken.</p><p>Verstreiche je einen Tropfen Apfelbalsamico auf den Scheiben. Setze erst kurz vor dem Servieren eine Rosette auf jede Scheibe.</p>
        <h2>Beim Degustieren</h2><p>Streue einige geröstete Haselnusssplitter neben die Rosetten. So kannst du beim Probieren zwischen weich und knackig wechseln.</p>
        <p>Aus Maischhausen · <a href="/produkte/apfelbalsamico">Apfelbalsamico von Biottos Lädeli</a></p>
        <p>Weiterprobieren · <a href="/pages/tomme-vaudoise-balsamico">Tomme Vaudoise</a> oder <a href="/pages/emmentaler-kaese-balsamico">Emmentaler AOP</a></p>
        <p><small><a href="https://www.schweizerkaese.ch/unser-schweizer-kaese/cheesefinder/detail/tete-de-moine-aop-classic">Sorteninformationen · Schweizer Käse</a></small></p>
        <p class="journal-back"><a href="/pages/genusswelt">← Alle zwölf Käse entdecken</a></p>
      </div>
    </article>`
  },
  '/pages/sbrinz-balsamico': {
    title: 'Was passt zu Sbrinz AOP? Birnen-Balsamico & Tipps',
    description: 'Birnen-Balsamico passt zu Sbrinz, weil seine Fruchtsüsse die salzige Würze auffängt. Probier dazu Baumnüsse und frische Birne.',
    content: `<article class="container journal-article">
      <nav class="breadcrumbs" aria-label="Brotkrumennavigation"><a href="/">Startseite</a> / <a href="/pages/genusswelt">Biottos Genusswelt</a></nav>
      <header class="journal-article-header">
        <div><p class="journal-kicker">Schweizer Käse · 05</p><h1>Was passt zu Sbrinz AOP?</h1><p class="journal-deck">Birnen-Balsamico passt zu Sbrinz, weil seine Fruchtsüsse die salzige Würze auffängt. Probier dazu Baumnüsse und frische Birne.</p></div>
        <div><img loading="eager" src="https://cdn.shopify.com/s/files/1/0967/9559/0922/files/Sbrinz.jpg?v=1797897803&amp;width=960" width="620" height="564" alt="Stücke von fünf Jahre gereiftem Sbrinz auf einem Holzbrett"></div>
      </header>
      <div class="journal-body">
        <h2>Sbrinz brechen oder hobeln?</h2><p>Der extraharte Innerschweizer Käse lässt sich in Möckli brechen oder fein hobeln. In den Bruchstellen eines Möcklis bleibt ein winziger Tropfen haften. Bei einer dünnen Rolle genügt schon der Kontakt mit einer gewürzten Birnenspalte.</p>
        <p class="journal-kicker">Für zwei Personen</p><h2>Ein Apéro ohne Besteck</h2>
        <p>Brich 80 g Sbrinz in mundgerechte Stücke. Lege eine halbe Birne in schmalen Spalten und vier halbierte Baumnüsse dazu.</p><p>Streiche mit der Rückseite eines Teelöffels eine Spur Birnen-Balsamico auf den Teller. Ziehe nur eine Ecke des Käses hindurch.</p>
        <h2>Beim Degustieren</h2><p>Probiere dieselbe Menge Käse einmal am Stück und einmal gehobelt. Achte darauf, wann du die Salzigkeit am deutlichsten wahrnimmst.</p>
        <p>Aus Maischhausen · <a href="/produkte/birnen-balsamico">Birnen-Balsamico von Biottos Lädeli</a></p>
        <p>Weiterprobieren · <a href="/pages/etivaz-balsamico">L’Etivaz AOP</a> oder <a href="/pages/appenzeller-kaese-balsamico">Appenzeller®</a></p>
        <p><small><a href="https://www.schweizerkaese.ch/unser-schweizer-kaese/cheesefinder/detail/sbrinz-aop">Sorteninformationen · Schweizer Käse</a></small></p>
        <p class="journal-back"><a href="/pages/genusswelt">← Alle zwölf Käse entdecken</a></p>
      </div>
    </article>`
  },
  '/pages/vacherin-fribourgeois-balsamico': {
    title: 'Was passt zu Vacherin Fribourgeois AOP? Apfelbalsamico & Tipps',
    description: 'Zu Vacherin Fribourgeois passt Apfelbalsamico auf gedünstetem Lauch. Dazu genügt ein Stück knuspriges Brot.',
    content: `<article class="container journal-article">
      <nav class="breadcrumbs" aria-label="Brotkrumennavigation"><a href="/">Startseite</a> / <a href="/pages/genusswelt">Biottos Genusswelt</a></nav>
      <header class="journal-article-header">
        <div><p class="journal-kicker">Schweizer Käse · 06</p><h1>Was passt zu Vacherin Fribourgeois AOP?</h1><p class="journal-deck">Zu Vacherin Fribourgeois passt Apfelbalsamico auf gedünstetem Lauch. Dazu genügt ein Stück knuspriges Brot.</p></div>
        <div><img loading="eager" src="https://cdn.shopify.com/s/files/1/0967/9559/0922/files/VF_mi-sal_C3_A92.jpg?v=1797897860&amp;width=960" width="5184" height="3456" alt="Vacherin Fribourgeois im Anschnitt"></div>
      </header>
      <div class="journal-body">
        <h2>Passt Balsamico ins Fondue?</h2><p>Vacherin Fribourgeois schmilzt besonders fein und gehört ins Freiburger Fondue. Wir servieren die Säure separat. So bleibt der Geschmack im Caquelon unverändert und jeder kann den Kontrast selbst dosieren.</p>
        <p class="journal-kicker">Für zwei Personen</p><h2>Lauchcroûtons mit Vacherin</h2>
        <p>Schneide den weissen Teil einer kleinen Lauchstange in Ringe. Wasche sie und dünste sie mit etwas Butter weich.</p><p>Nimm die Pfanne vom Herd und rühre einen halben Teelöffel Apfelbalsamico unter. Verteile den Lauch auf vier warmen Brotscheiben und belege sie mit 80 g Vacherin.</p>
        <h2>Beim Degustieren</h2><p>Lass eine der Scheiben ohne Lauch. Vergleiche den schmelzenden Käse auf dem noch warmen Brot mit der süsslichen Lauchfüllung.</p>
        <p>Aus Maischhausen · <a href="/produkte/apfelbalsamico">Apfelbalsamico von Biottos Lädeli</a></p>
        <p>Weiterprobieren · <a href="/pages/vacherin-mont-d-or-balsamico">Vacherin Mont-d’Or AOP</a> oder <a href="/pages/emmentaler-kaese-balsamico">Emmentaler AOP</a></p>
        <p><small><a href="https://www.schweizerkaese.ch/unser-schweizer-kaese/cheesefinder/detail/vacherin-fribourgeois-aop">Sorteninformationen · Schweizer Käse</a></small></p>
        <p class="journal-back"><a href="/pages/genusswelt">← Alle zwölf Käse entdecken</a></p>
      </div>
    </article>`
  },
  '/pages/vacherin-mont-d-or-balsamico': {
    title: 'Was passt zu Vacherin Mont-d’Or AOP? Birnen-Balsamico & Tipps',
    description: 'Zum cremigen Vacherin Mont-d’Or passen kleine Kartoffeln, reife Birne und Birnen-Balsamico. Ein unkompliziertes Winteressen für zwei.',
    content: `<article class="container journal-article">
      <nav class="breadcrumbs" aria-label="Brotkrumennavigation"><a href="/">Startseite</a> / <a href="/pages/genusswelt">Biottos Genusswelt</a></nav>
      <header class="journal-article-header">
        <div><p class="journal-kicker">Schweizer Käse · 07</p><h1>Was passt zu Vacherin Mont-d’Or AOP?</h1><p class="journal-deck">Zum cremigen Vacherin Mont-d’Or passen kleine Kartoffeln, reife Birne und Birnen-Balsamico. Ein unkompliziertes Winteressen für zwei.</p></div>
        <div><img loading="eager" src="https://cdn.shopify.com/s/files/1/0967/9559/0922/files/Vacherin_Mont_d_27OR1.jpg?v=1797897862&amp;width=960" width="5184" height="3456" alt="Vacherin Mont-d’Or auf einer dunklen Platte"></div>
      </header>
      <div class="journal-body">
        <h2>Was passt zum weichen Kern?</h2><p>Der Schweizer Vacherin Mont-d’Or hat von Ende September bis April Saison. Sein weiches Inneres lässt sich gut löffeln. Für den Kontrast schneiden wir eine feste Birne in kleine Würfel, die beim Kauen noch Biss haben.</p>
        <p class="journal-kicker">Für zwei Personen</p><h2>Gschwellti mit Birnenwürfeln</h2>
        <p>Koche sechs kleine Kartoffeln in der Schale weich. Würfle eine halbe Birne und mische sie mit einem halben Teelöffel Birnen-Balsamico.</p><p>Halbiere die Kartoffeln und drücke die Schnittflächen leicht ein. Setze je einen Löffel Vacherin darauf und gib ein paar Birnenwürfel daneben.</p>
        <h2>Beim Degustieren</h2><p>Lass den Käse auf der ersten Kartoffel ganz leicht anschmelzen. Probiere den nächsten Löffel direkt mit der kühlen Birne.</p>
        <p>Aus Maischhausen · <a href="/produkte/birnen-balsamico">Birnen-Balsamico von Biottos Lädeli</a></p>
        <p>Weiterprobieren · <a href="/pages/vacherin-fribourgeois-balsamico">Vacherin Fribourgeois AOP</a> oder <a href="/pages/appenzeller-kaese-balsamico">Appenzeller®</a></p>
        <p><small><a href="https://www.schweizerkaese.ch/unser-schweizer-kaese/cheesefinder/detail/vacherin-mont-dor-aop">Sorteninformationen · Schweizer Käse</a></small></p>
        <p class="journal-back"><a href="/pages/genusswelt">← Alle zwölf Käse entdecken</a></p>
      </div>
    </article>`
  },
  '/pages/schweizer-tilsiter-balsamico': {
    title: 'Was passt zu Schweizer Tilsiter? Apfelbalsamico & Tipps',
    description: 'Ein Käsesalat mit Schweizer Tilsiter, Gurke und Apfelbalsamico schmeckt frisch und behält auch mit wenig Sauce seinen Biss.',
    content: `<article class="container journal-article">
      <nav class="breadcrumbs" aria-label="Brotkrumennavigation"><a href="/">Startseite</a> / <a href="/pages/genusswelt">Biottos Genusswelt</a></nav>
      <header class="journal-article-header">
        <div><p class="journal-kicker">Schweizer Käse · 08</p><h1>Was passt zu Schweizer Tilsiter?</h1><p class="journal-deck">Ein Käsesalat mit Schweizer Tilsiter, Gurke und Apfelbalsamico schmeckt frisch und behält auch mit wenig Sauce seinen Biss.</p></div>
        <div><img loading="eager" src="https://cdn.shopify.com/s/files/1/0967/9559/0922/files/Tilsiter_vert.jpg?v=1797897823&amp;width=960" width="5184" height="3456" alt="Milder Schweizer Tilsiter mit grüner Etikette"></div>
      </header>
      <div class="journal-body">
        <h2>Welcher Tilsiter für den Salat?</h2><p>Für einen milden Salat wählen wir den grünen Tilsiter. Wenn du einen kräftigeren Tilsiter nimmst, probiere die Sauce zuerst mit einem Käsewürfel. Oft braucht sie dann kaum Salz.</p>
        <p class="journal-kicker">Für zwei Personen</p><h2>Tilsitersalat fürs Znacht</h2>
        <p>Schneide 120 g Tilsiter in Stängeli. Halbiere eine halbe Salatgurke längs, entferne die Kerne mit einem Löffel und schneide das Fruchtfleisch quer.</p><p>Verrühre einen Teelöffel Apfelbalsamico mit zwei Teelöffeln Rapsöl und etwas mildem Senf. Mische die Sauce erst am Tisch unter Käse und Gurke.</p>
        <h2>Beim Degustieren</h2><p>Schneide etwas Schnittlauch darüber. Statt Zwiebeln kannst du einige feine Radieslischeiben für eine milde Schärfe nehmen.</p>
        <p>Aus Maischhausen · <a href="/produkte/apfelbalsamico">Apfelbalsamico von Biottos Lädeli</a></p>
        <p>Weiterprobieren · <a href="/pages/gruyere-balsamico">Le Gruyère AOP</a> oder <a href="/pages/emmentaler-kaese-balsamico">Emmentaler AOP</a></p>
        <p><small><a href="https://www.schweizerkaese.ch/unser-schweizer-kaese/tilsiter">Sorteninformationen · Schweizer Käse</a></small></p>
        <p class="journal-back"><a href="/pages/genusswelt">← Alle zwölf Käse entdecken</a></p>
      </div>
    </article>`
  },
  '/pages/walliser-raclette-balsamico': {
    title: 'Was passt zu Walliser Raclette AOP? Apfelbalsamico & Tipps',
    description: 'Zu Walliser Raclette passen in Apfelbalsamico geschwenkte Zwiebeln. Ihre feine Säure ergänzt den geschmolzenen Käse und die Kartoffeln.',
    content: `<article class="container journal-article">
      <nav class="breadcrumbs" aria-label="Brotkrumennavigation"><a href="/">Startseite</a> / <a href="/pages/genusswelt">Biottos Genusswelt</a></nav>
      <header class="journal-article-header">
        <div><p class="journal-kicker">Schweizer Käse · 09</p><h1>Was passt zu Walliser Raclette AOP?</h1><p class="journal-deck">Zu Walliser Raclette passen in Apfelbalsamico geschwenkte Zwiebeln. Ihre feine Säure ergänzt den geschmolzenen Käse und die Kartoffeln.</p></div>
        <div><img loading="eager" src="https://cdn.shopify.com/s/files/1/0967/9559/0922/files/Raclette_20190720_1256.jpg?v=1797897804&amp;width=960" width="3641" height="2048" alt="Raclette am offenen Feuer im Wallis"></div>
      </header>
      <div class="journal-body">
        <h2>Balsamico vor oder nach dem Schmelzen?</h2><p>Der Walliser Raclettekäse AOP wird aus Rohmilch im Wallis hergestellt. Wir lassen seine goldene Oberfläche unberührt. Die Fruchtsäure kommt mit den Zwiebeln erst auf dem Teller dazu.</p>
        <p class="journal-kicker">Für zwei Personen</p><h2>Eine warme Beilage zum Raclette</h2>
        <p>Schneide eine kleine rote Zwiebel in Streifen und einen Viertel Apfel in feine Stifte. Dünste die Zwiebel in wenig Rapsöl glasig.</p><p>Gib den Apfel kurz dazu, ziehe die Pfanne vom Herd und schwenke alles mit einem Teelöffel Apfelbalsamico. Serviere die Mischung zu den Gschwellti.</p>
        <h2>Beim Degustieren</h2><p>Probiere die erste Kartoffel mit Raclette pur und die zweite mit einem Löffel Zwiebeln. Die Apfelstifte sollten noch etwas knacken.</p>
        <p>Aus Maischhausen · <a href="/produkte/apfelbalsamico">Apfelbalsamico von Biottos Lädeli</a></p>
        <p>Weiterprobieren · <a href="/pages/schweizer-tilsiter-balsamico">Schweizer Tilsiter</a> oder <a href="/pages/emmentaler-kaese-balsamico">Emmentaler AOP</a></p>
        <p><small><a href="https://www.schweizerkaese.ch/unser-schweizer-kaese/cheesefinder/detail/raclette-du-valais-aop">Sorteninformationen · Schweizer Käse</a></small></p>
        <p class="journal-back"><a href="/pages/genusswelt">← Alle zwölf Käse entdecken</a></p>
      </div>
    </article>`
  },
  '/pages/glarner-schabziger-balsamico': {
    title: 'Was passt zu Glarner Schabziger? Apfelbalsamico & Tipps',
    description: 'Zu Glarner Schabziger empfehlen wir Apfelbalsamico auf Radiesli. Die knackigen Scheiben geben dem würzigen Zigerbrüt Frische.',
    content: `<article class="container journal-article">
      <nav class="breadcrumbs" aria-label="Brotkrumennavigation"><a href="/">Startseite</a> / <a href="/pages/genusswelt">Biottos Genusswelt</a></nav>
      <header class="journal-article-header">
        <div><p class="journal-kicker">Schweizer Käse · 10</p><h1>Was passt zu Glarner Schabziger?</h1><p class="journal-deck">Zu Glarner Schabziger empfehlen wir Apfelbalsamico auf Radiesli. Die knackigen Scheiben geben dem würzigen Zigerbrüt Frische.</p></div>
        <div><img loading="eager" src="https://cdn.shopify.com/s/files/1/0967/9559/0922/files/Zigerbr_C3_BCt.jpg?v=1797897803&amp;width=960" width="768" height="1024" alt="Zigerbrüt mit Glarner Schabziger"></div>
      </header>
      <div class="journal-body">
        <h2>Warum schmeckt Schabziger so anders?</h2><p>Schabzigerklee gibt dem Glarner Spezialkäse seine typische Kräuternote. Schon etwas geriebener Ziger prägt die ganze Butter. Fang mit einer kleinen Menge an und probiere sie direkt auf Brot.</p>
        <p class="journal-kicker">Für zwei Personen</p><h2>Zigerbutter für vier Brötli</h2>
        <p>Verrühre 30 g weiche Butter mit einem Teelöffel fein geriebenem Schabziger. Bestreiche damit vier kleine Scheiben Ruchbrot.</p><p>Schneide drei Radiesli in feine Scheiben. Wende sie in wenigen Tropfen Apfelbalsamico und lege sie leicht überlappend auf die Butter.</p>
        <h2>Beim Degustieren</h2><p>Ist dir die Kräuternote zu intensiv, mische mehr Butter unter. Ein dickerer Belag aus Radiesli bringt zusätzlich Biss.</p>
        <p>Aus Maischhausen · <a href="/produkte/apfelbalsamico">Apfelbalsamico von Biottos Lädeli</a></p>
        <p>Weiterprobieren · <a href="/pages/tete-de-moine-balsamico">Tête de Moine AOP</a> oder <a href="/pages/emmentaler-kaese-balsamico">Emmentaler AOP</a></p>
        <p><small><a href="https://schabziger.ch/produkte/">Sorteninformationen · GESKA</a></small></p>
        <p class="journal-back"><a href="/pages/genusswelt">← Alle zwölf Käse entdecken</a></p>
      </div>
    </article>`
  },
  '/pages/etivaz-balsamico': {
    title: 'Was passt zu L’Etivaz AOP? Birnen-Balsamico & Tipps',
    description: 'Zu L’Etivaz passen Dörrbirnen, Roggenbrot und Birnen-Balsamico. Die konzentrierte Frucht hält dem würzigen Waadtländer Alpkäse stand.',
    content: `<article class="container journal-article">
      <nav class="breadcrumbs" aria-label="Brotkrumennavigation"><a href="/">Startseite</a> / <a href="/pages/genusswelt">Biottos Genusswelt</a></nav>
      <header class="journal-article-header">
        <div><p class="journal-kicker">Schweizer Käse · 11</p><h1>Was passt zu L’Etivaz AOP?</h1><p class="journal-deck">Zu L’Etivaz passen Dörrbirnen, Roggenbrot und Birnen-Balsamico. Die konzentrierte Frucht hält dem würzigen Waadtländer Alpkäse stand.</p></div>
        <div><img loading="eager" src="https://cdn.shopify.com/s/files/1/0967/9559/0922/files/Etivaz.jpg?v=1797897806&amp;width=960" width="5184" height="3456" alt="L’Etivaz mit Naturrinde auf einer Schieferplatte"></div>
      </header>
      <div class="journal-body">
        <h2>Was macht L’Etivaz besonders?</h2><p>In den Waadtländer Alpen entsteht dieser Käse während der Alpsaison von Hand über offenem Feuer. Für die Degustation lohnt es sich, eine Ecke pur zu kosten und erst danach mit der Frucht zu vergleichen.</p>
        <p class="journal-kicker">Für zwei Personen</p><h2>Dörrbirnen auf Roggenbrot</h2>
        <p>Schneide eine weiche Dörrbirne in feine Streifen. Ist sie sehr fest, lass sie in wenig warmem Wasser weich werden und tupfe sie ab.</p><p>Mische die Streifen mit einem halben Teelöffel Birnen-Balsamico. Verteile sie auf vier dünnen Stücken Roggenbrot und lege Splitter von insgesamt 70 g L’Etivaz darauf.</p>
        <h2>Beim Degustieren</h2><p>Tausche bei zwei Broten die Dörrbirne gegen frische Birne aus. Welche Kombination lässt dich zuerst den Käse schmecken?</p>
        <p>Aus Maischhausen · <a href="/produkte/birnen-balsamico">Birnen-Balsamico von Biottos Lädeli</a></p>
        <p>Weiterprobieren · <a href="/pages/gruyere-balsamico">Le Gruyère AOP</a> oder <a href="/pages/appenzeller-kaese-balsamico">Appenzeller®</a></p>
        <p><small><a href="https://www.schweizerkaese.ch/unser-schweizer-kaese/cheesefinder/detail/letivaz-aop">Sorteninformationen · Schweizer Käse</a></small></p>
        <p class="journal-back"><a href="/pages/genusswelt">← Alle zwölf Käse entdecken</a></p>
      </div>
    </article>`
  },
  '/pages/tomme-vaudoise-balsamico': {
    title: 'Was passt zu Tomme Vaudoise? Birnen-Balsamico & Tipps',
    description: 'Zu Tomme Vaudoise passt ein Nüsslisalat mit Birnen-Balsamico und gerösteten Kürbiskernen. Der weiche Käse bleibt dabei im Mittelpunkt.',
    content: `<article class="container journal-article">
      <nav class="breadcrumbs" aria-label="Brotkrumennavigation"><a href="/">Startseite</a> / <a href="/pages/genusswelt">Biottos Genusswelt</a></nav>
      <header class="journal-article-header">
        <div><p class="journal-kicker">Schweizer Käse · 12</p><h1>Was passt zu Tomme Vaudoise?</h1><p class="journal-deck">Zu Tomme Vaudoise passt ein Nüsslisalat mit Birnen-Balsamico und gerösteten Kürbiskernen. Der weiche Käse bleibt dabei im Mittelpunkt.</p></div>
        <div><img loading="eager" src="https://cdn.shopify.com/s/files/1/0967/9559/0922/files/Tomme-IMG_5359.jpg?v=1797897806&amp;width=960" width="5616" height="3744" alt="Tomme Vaudoise zur Degustation an den Swiss Cheese Awards"></div>
      </header>
      <div class="journal-body">
        <h2>Wie bleibt die Tomme beim Anrichten ganz?</h2><p>Die Waadtländer Weichkäsespezialität passt besonders gut zu einem kleinen Salat. Schneide sie noch kühl mit einem schmalen Messer und wische die Klinge zwischen den Schnitten ab. So bleiben die Stücke auch bei weicher Mitte in Form.</p>
        <p class="journal-kicker">Für zwei Personen</p><h2>Ein Salatteller für zwei</h2>
        <p>Wasche zwei Handvoll Nüsslisalat und schleudere ihn trocken. Röste einen Esslöffel Kürbiskerne ohne Öl und lass sie abkühlen.</p><p>Verrühre einen Teelöffel Birnen-Balsamico mit zwei Teelöffeln Rapsöl. Wende nur die Blätter darin. Verteile die Tomme in Spalten darauf und streue die Kerne darüber.</p>
        <h2>Beim Degustieren</h2><p>Probiere eine Spalte mit einem Stück frischer Birne. Die saftige Frucht macht aus dem kleinen Salat einen Abschluss für ein Menü.</p>
        <p>Aus Maischhausen · <a href="/produkte/birnen-balsamico">Birnen-Balsamico von Biottos Lädeli</a></p>
        <p>Weiterprobieren · <a href="/pages/vacherin-mont-d-or-balsamico">Vacherin Mont-d’Or AOP</a> oder <a href="/pages/appenzeller-kaese-balsamico">Appenzeller®</a></p>
        <p><small><a href="https://www.schweizerkaese.ch/unser-schweizer-kaese/tomme-vaudoise">Sorteninformationen · Schweizer Käse</a></small></p>
        <p class="journal-back"><a href="/pages/genusswelt">← Alle zwölf Käse entdecken</a></p>
      </div>
    </article>`
  },
  '/pages/appenzeller-kaese-balsamico': {
    title: 'Was passt zu Appenzeller Käse? | Birne und Balsamico',
    description: 'Birne, Baumnuss oder Apfel? Entdecke, was zu mildem und kräftigem Appenzeller Käse passt, mit einem einfachen Apéro für zwei und Birnen-Balsamico.',
    content: `<article class="container journal-article">
      <nav class="breadcrumbs" aria-label="Brotkrumennavigation"><a href="/">Startseite</a> / <a href="/pages/genusswelt">Biottos Genusswelt</a></nav>
      <div class="journal-article-header"><div><p class="journal-kicker">Schweizer Käse · 01</p><h1>Was passt zu Appenzeller® Käse?</h1><p class="journal-deck">Die Birne bringt Süsse, die Baumnuss eine feine Bitterkeit. Ein Tropfen Birnen-Balsamico verbindet beides mit der Würze des Käses.</p></div><div><img src="https://cdn.shopify.com/s/files/1/0967/9559/0922/files/Appenzeller__cheese.jpg?v=1797897110" alt="Appenzeller am Stück mit rot-blauer Rindenetikette und dünnen Käsescheiben" width="1024" height="768" decoding="async"></div>
      <div class="journal-body">
        <h2>Welche Reife liegt auf deinem Brett?</h2><p>Appenzeller® wird mit einer Kräutersulz gepflegt. Je nach Reife lohnt es sich, die Beilage zu wechseln.</p>
        <p><strong>Mild-Würzig · mindestens 3 Monate</strong><br>Schneide eine feste Birne hauchdünn auf. Gib den Balsamico auf die Birne und lass den Käse pur. So kannst du die Frucht beim zweiten Bissen weglassen und direkt vergleichen.</p>
        <p><strong>Kräftig-Würzig · 4 bis 5 Monate</strong><br>Nimm eine saftigere Birne und einen halben Baumnusskern. Die leicht herbe Nuss setzt der Süsse einen Kontrast entgegen.</p>
        <h2>Ein kleiner Apéro für zwei</h2><p>Schneide 80 g Appenzeller® in sechs Stücke. Verteile sechs Birnenschnitze fächerförmig auf einem Teller. Lege den Käse daneben und brich drei Baumnusskerne darüber. Serviere den Birnen-Balsamico in einem kleinen Schälchen zum Eintauchen.</p>
        <h2>Passt auch Apfelbalsamico dazu?</h2><p>Ja. Wenn dir die reife Birne zu süss ist, probiere einen säuerlichen Apfelschnitz mit einem Tropfen <a href="/produkte/apfelbalsamico">Apfelbalsamico</a>. Lass die Nuss für diesen Vergleich weg.</p>
        <small>Reifeangaben von Appenzeller® · <a href="https://www.appenzeller.ch/de-ch/shop/Appenzeller-Mild-Wuerzig/360000.3">Mild-Würzig</a> und <a href="https://www.appenzeller.ch/de-ch/shop/Appenzeller-Kraeftig-Wuerzig/360002.1">Kräftig-Würzig</a></small><p>Aus unserer Manufaktur · <a href="/produkte/birnen-balsamico">Birnen-Balsamico entdecken</a></p>
        <h2>Zum Vergleichen</h2><p><a href="/pages/emmentaler-kaese-balsamico">Emmentaler AOP mit Apfel →</a></p>
        <p><small>Sepp Zehnder · Milchtechnologe EFZ · Biottos Lädeli</small></p>
        
      </div>
    </article>`
  },
  '/pages/emmentaler-kaese-balsamico': {
    title: 'Was passt zu Emmentaler AOP? | Apfel und Balsamico',
    description: 'Probiere Emmentaler AOP mit Apfel, Haselnüssen und Apfelbalsamico. Mit Rezept für knusprige Emmentaler-Schnitten und Tipps zur Apfelwahl.',
    content: `<article class="container journal-article">
      <nav class="breadcrumbs" aria-label="Brotkrumennavigation"><a href="/">Startseite</a> / <a href="/pages/genusswelt">Biottos Genusswelt</a></nav>
      <div class="journal-article-header"><div><p class="journal-kicker">Schweizer Käse · 02</p><h1>Was passt zu Emmentaler AOP?</h1><p class="journal-deck">Knackiger Apfel, geröstete Haselnüsse und ein Tropfen Apfelbalsamico auf warmem Ruchbrot lassen der feinen Nussnote des Käses Platz.</p></div><div><img src="https://cdn.shopify.com/s/files/1/0967/9559/0922/files/Emmentaler.jpg?v=1797897110" alt="Schweizer Emmentaler mit grossen runden Löchern und goldener Rinde" width="948" height="800" decoding="async"></div>
      <div class="journal-body">
        <h2>Warum der erste Tropfen aufs Brot gehört</h2><p>Beim milden Emmentaler AOP kann kräftige Säure die feine Nussnote überdecken. Gib einen Tropfen Apfelbalsamico auf die Brotkrume. Sie nimmt ihn auf, während du den Käse beim ersten Kontakt mit der Zunge noch pur schmeckst.</p>
        <p>Für den Einstieg eignet sich Emmentaler AOP Mild/Classic. Er reift mindestens vier Monate. Bei einem länger gereiften Stück kannst du die Süsse einer reifen Birne mit der Frische des Apfels vergleichen.</p>
        <h2>Knusprige Emmentaler-Schnitten für zwei</h2><p>Röste zwei dünne Scheiben Ruchbrot und halbiere sie. Schneide einen halben Apfel in feine Spalten und hobele 60 g Emmentaler AOP in breite Streifen.</p>
        <p>Gib auf zwei der vier Brotstücke je einen Tropfen Apfelbalsamico. Belege alle vier mit Apfel und Käse. Zum Schluss zerdrückst du ein paar geröstete Haselnüsse darüber. Vergleiche die beiden Varianten direkt.</p>
        <h2>Welcher Apfel passt am besten?</h2><p>Für einen frischen Biss empfehlen wir einen festen, säuerlichen Apfel. Ist dein Apfel schon sehr sauer, probiere zuerst nur das Brot mit Käse und Frucht. Vielleicht reicht dir die Säure bereits.</p>
        <p><a href="/sortenbuch">Thurgauer Äpfel im Sortenarchiv entdecken&nbsp;→</a></p>
        <p><small>Zur Reifung · <a href="https://www.emmentaler.ch/de/sorte/mild-classic">Emmentaler Switzerland, Mild/Classic</a></small></p>
        <p>Aus unserer Manufaktur · <a href="/produkte/apfelbalsamico">Apfelbalsamico entdecken</a></p>
        <h2>Zum Vergleichen</h2><p><a href="/pages/appenzeller-kaese-balsamico">Appenzeller® mit Birne →</a></p>
        <p><small>Sepp Zehnder · Milchtechnologe EFZ · Biottos Lädeli</small></p>
        
      </div>
    </article>`
  },
  '/sortenbuch': book,
  '/firmengeschenke-thurgau': {
    title: 'Firmengeschenke aus dem Thurgau',
    description: 'Drei Geschenkideen aus Maischhausen für Ihr Team und Ihre Kundschaft. Fragen Sie uns nach Verfügbarkeit, Grusskarte und Versand.',
    content: `<section class="container page-content bt-business bl-story">
      <header><small>Aus unserem Hofladen</small><h1>Firmengeschenke aus dem Thurgau</h1><p>Ein Dankeschön fürs Team oder ein Gruss zur Schlüsselübergabe? Diese drei Geschenke stellen wir in Maischhausen zusammen.</p></header><div class="bl-gifts"><figure><a href="/produkte/thurgauer-apfelharass"><img src="https://cdn.shopify.com/s/files/1/0967/9559/0922/files/thurgauer-apfelharass.jpg?v=1797018038" alt="Apfelharass aus dem Hofladen" width="450" height="600"><strong>Thurgauer Apfelharass <span>CHF 45</span></strong></a><p>Apfelsaft, Apfelessig, Apfelbalsamico und gedörrte Zwetschgen.</p></figure>
<figure><a href="/produkte/thurgauer-choerbli"><img src="/assets/thurgauer-choerbli-920.webp" alt="Chörbli aus dem Hofladen" width="450" height="600"><strong>Thurgauer Chörbli <span>CHF 59</span></strong></a><p>Birnenweggen, Birnenbalsamico, Tomatensauce und Apfelbalsamico.</p></figure>
<figure><a href="/produkte/thurgauer-festtags-harass"><img src="https://cdn.shopify.com/s/files/1/0967/9559/0922/files/thurgauer-festtags-harass.jpg?v=1797018038" alt="Festtags-Harass aus dem Hofladen" width="450" height="600"><strong>Thurgauer Festtags-Harass <span>CHF 89</span></strong></a><p>Quittenpunsch, Birnensaft, Birnel, Brezeli und Apfelbalsamico.</p></figure></div>
      <div class="bl-note"><h2>Wie viele Menschen möchten Sie beschenken?</h2><p>Nennen Sie uns Stückzahl, Budget pro Geschenk und Wunschtermin. Ob Abholung, persönliche Grusskarte oder Versand an einzelne Adressen – wir prüfen gerne, was möglich ist.</p>
      <a class="business-contact" href="/kontakt">Offerte anfragen</a>
      <p><a href="/firmen-gastronomie">Firmen &amp; Gastronomie</a></p></div>
    </section>`
  },
  '/apfelbalsamico-manufakturen': {
    title: 'Apfelbalsamico für Käsereien und Manufakturen',
    description: 'Sepp Zehnder, gelernter Milchtechnologe, lädt zum Vergleich von Käse mit Apfel- und Birnenbalsamico ein.',
    content: `<section class="container page-content bt-business bl-story">
      <div class="bl-pair"><div><small>Für Käsereien und Manufakturen</small><h1>Apfelbalsamico zum Käse</h1><p>Wie schmeckt Ihr reifster Käse mit einem Tropfen Apfelbalsamico? Am liebsten probiere ich das mit einem würzigen Appenzeller. Den habe ich früher selbst hergestellt.</p><p><b>Sepp Zehnder</b><br>Milchtechnologe EFZ</p></div><img src="/assets/biottos-josef-apfel-1200.webp" width="1200" height="773" alt="Sepp Zehnder mit Apfel und Balsamico im Lädeli"></div>
      <div class="bl-note"><h2>Ein Käse, drei Kostproben</h2><p>Schneiden Sie drei Stücke vom selben Laib. Probieren Sie das erste pur, das zweite mit Apfelbalsamico und das dritte mit Birnenbalsamico. Welche Kombination würden Sie Ihren Kunden empfehlen?</p><p>Für ein gemeinsames Geschenkset, eine Pralinenfüllung, ein Dressing oder eine Glace besprechen wir gerne eine Testmenge. Nennen Sie uns Ihre Idee, Menge und den gewünschten Termin.</p>
      <a class="business-contact" href="/kontakt">Kostprobe mit Sepp besprechen</a>
      <p><a href="/firmen-gastronomie">Firmen &amp; Gastronomie</a></p></div>
    </section>`
  },
  '/genussreise-maischhausen': {
    title: 'Vom Apfel zum Balsamico – zu Besuch in Maischhausen',
    description: 'Private Degustation mit Sepp in Maischhausen. Eine Stunde für bis zu zehn Personen, CHF 190 pro Gruppe.',
    content: `<section class="container page-content bt-business bl-story">
      <div class="bl-pair"><div><small>Thurgauer Gold · Maischhausen</small><h1>Vom Apfel zum Balsamico</h1><p>Sepp schenkt zwei kleine Kostproben ein. Was riechen Sie zuerst? Und wie verändert sich die Säure, wenn zum Apfelessig die Süsse des Apfeldicksafts kommt?</p><p><b>CHF 190 pro Gruppe</b><br>Eine Stunde · bis 10 Personen</p></div><img src="/assets/presse-josef-zwei-flaschen.jpg" width="1600" height="1059" alt="Sepp begrüsst Sie mit zwei Flaschen im Hofladen"></div>
      <div class="bl-note"><h2>Eine Stunde bei uns im Lädeli</h2><p>Wir beginnen mit einem Glas Süssmost. Sepp erzählt von unseren Äpfeln und der Reifezeit. Dann vergleichen wir Apfelessig und Apfelbalsamico – erst den Duft, dann Säure und Süsse.</p><p>Schicken Sie uns zwei mögliche Termine und die Gruppengrösse. Möchten Sie Schweizer Käse dazu probieren? Wir klären den Aufpreis und allfällige Unverträglichkeiten vorab.</p>
      <a class="business-contact" href="/kontakt">Hofbesuch anfragen</a>
      <p><a href="/firmen-gastronomie">Firmen &amp; Gastronomie</a></p></div>
    </section>`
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
      <h2>Welcher Schweizer Apfelbalsamico passt am besten zu mir?</h2>
      <p>Für eine Käseplatte lohnt sich ein fruchtiger Balsamico, dessen Säure auch nach einem Bissen Käse noch zu schmecken ist. Für Rüeblisalat mit süssen Äpfeln greifen wir dagegen zu Apfelessig. Die Frucht bringt schon genügend Süsse mit.</p>
      <p>Vergleiche auf dem Etikett die Zutaten und die Herkunft der Äpfel. Frag bei einer Altersangabe nach, was genau gereift ist. Bei uns beziehen sich die rund drei Jahre auf den Apfelessig vor der Zugabe des eingekochten Süssmosts.</p>
      <p><a href="/essigakademie#herstellung">Wie aus Most Essig wird</a> · <a href="/pages/genusswelt">Mit Schweizer Käse degustieren</a></p>
      <h2>Wo kann ich Schweizer Apfelbalsamico kaufen?</h2>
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
