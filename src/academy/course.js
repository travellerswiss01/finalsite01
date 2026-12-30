import {escape, icon, variantPrice} from '../catalog-ui.js';
import {engraving} from '../engravings.js';

const samples = [
 {id:'salat',symbol:'bottle',title:'Salatsauce abschmecken',chapter:2,
  question:'Deine Sauce ist zu sauer. Was probierst du zuerst?',
  answers:['Mehr Essig einrühren','Etwas Rapsöl einrühren'],correct:1,
  tip:'Rühre einen halben Teelöffel Rapsöl in die Sauce und probiere sie auf einem Salatblatt. Am Blatt schmeckt die Sauce anders als auf dem Löffel.'},
 {id:'kaese',symbol:'leaf',title:'Käse und Balsamico kombinieren',chapter:3,
  question:'Wie findest du heraus, was ein Tropfen Balsamico mit dem Käse macht?',
  answers:['Ein Stück pur probieren','Zwei Käsesorten mischen'],correct:0,
  tip:'Schneide zwei gleich grosse Stückchen vom selben Käse ab. Lass das erste pur und gib auf das zweite einen Tropfen Apfelbalsamico. Bei welchem Stück schmeckst du die salzige Note deutlicher?'},
 {id:'glace',symbol:'drop',title:'Vanilleglace verfeinern',chapter:5,
  question:'Wie findest du die richtige Menge Balsamico für deine Glace?',
  answers:['Die ganze Portion beträufeln','Löffelweise vergleichen'],correct:1,
  tip:'Lass einen Löffel Glace pur. Gib auf einen zweiten einen Tropfen Apfelbalsamico. Erkennst du die Vanille noch? Probiere erst dann eine höhere Dosis.'}
];

const topics = [
 ['Den Apfel erkennen','Apfelessig und Balsamico auf zwei Apfelschnitzen vergleichen',8],
 ['Die Salatsauce abstimmen','Die Sauce direkt am Nüsslisalat abschmecken',10],
 ['Zum Käse kombinieren','Sbrinz pur und mit einem Tropfen Balsamico probieren',10],
 ['Warme Gerichte verfeinern','Ofenrüebli auf drei Arten servieren, inklusive Backzeit',35],
 ['Die eigene Blindprobe','Vanilleglace mit unterschiedlich viel Balsamico degustieren',12]
];

function sample({id,symbol,title,chapter,question,answers,correct,tip}) {
 return `<details class="ac-sample" name="ac-sample" id="probe-${id}">
  <summary>${engraving(symbol)}<span>${title}</span>${icon('arrow')}</summary>
  <div class="ac-sample-body">
   <h3>${question}</h3>
   <div data-sample-answers hidden>${answers.map((answer,i)=>`<button type="button" aria-pressed="false" data-answer="${i===correct}">${answer}</button>`).join('')}</div>
   <div data-sample-solution><p><strong data-sample-feedback>${answers[correct]}.</strong> ${tip}</p>
   <a class="ac-textlink" href="#onlinekurs">Zur Kursübersicht · Lektion ${chapter} ${icon('arrow')}</a></div>
  </div>
 </details>`;
}

export function courseStart(course) {
 return `<section class="ac-start" id="schnupperlektion" aria-labelledby="probe-heading">
  <div class="ac-start-copy">
   <p class="ac-kicker">Biottos Lädeli · Thurgau</p>
   <h1>Essigakademie</h1>
   <h2 id="probe-heading">Was möchtest du ausprobieren?</h2>
   <p class="ac-start-intro">Wähle deine kostenlose Probelektion.</p>
   <div class="ac-samples">${samples.map(sample).join('')}</div>
   <div class="ac-course-actions"><a class="ac-button" href="#onlinekurs">${course?'Zum Kurs · '+variantPrice(course.variants[0]):'Onlinekurs entdecken'} ${icon('arrow')}</a><a href="#themen">Frei stöbern</a></div>
  </div>
  <figure><img src="/assets/biottos-josef-apfel-720.webp" width="720" height="464" alt="Sepp mit Apfel und Apfelbalsamico im Lädeli" fetchpriority="high" decoding="async">
  <figcaption>Sepp Zehnder · Maischhausen</figcaption></figure>
 </section>`;
}

export function courseOffer(email,course,booking,order) {
 const subject='Essigakademie – Anfrage zum Kursstart';
 const message='Grüezi Sepp,\n\nich interessiere mich für den Onlinekurs «Essig & Balsamico mit Sepp». Bitte gib mir einmalig Bescheid, sobald der Kurs buchbar ist.\n\nVielen Dank und liebe Grüsse';
 const contact='mailto:'+email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(message);
 const error=booking==='pruefen'?'Das Angebot hat sich geändert. Prüfe bitte den aktuellen Preis und die Verfügbarkeit.':
  booking==='erneut'?'Die Kasse liess sich nicht öffnen. Bitte versuche es noch einmal.':'';
 const buy=Boolean(course&&order);
 return `<section class="ac-course" id="onlinekurs" tabindex="-1" aria-labelledby="course-heading">
  <div class="ac-overview">
   <p class="ac-kicker">Onlinekurs · 5 Lektionen · ca. 75 Min.</p>
   <h2 id="course-heading">Essig &amp; Balsamico mit Sepp</h2>
   <p class="ac-pitch">Wann tut der Salatsauce ein Schuss Öl gut? Und wie viel Balsamico verträgt die Vanilleglace? Probier es mit mir in deiner Küche aus.</p>
   ${error?`<p class="ac-book-error" role="alert">${error} <a href="/kontakt">Hilfe erhalten</a></p>`:''}
   ${buy?`${order}
    <p id="ac-delivery">Nach der Zahlung erhältst du den Download per E-Mail. Keine Versandkosten.</p>
    <details class="ac-info">
     <summary>Zahlungsmöglichkeiten ${icon('chevron')}</summary>
     <p>Du wählst an der Shopify-Kasse, wie du bezahlst. Je nach Land und Gerät werden dir Visa, Mastercard, American Express, UnionPay, Apple Pay, Google Pay oder Shop Pay angezeigt.</p>
    </details>`:
    `<p class="ac-course-price">Der Kurs ist zurzeit nicht buchbar.</p>
    <a class="ac-button" href="${escape(contact)}">Kursstart per E-Mail anfragen ${icon('mail')}</a>
    <p class="ac-course-fine">Deine Mail-App öffnet eine unverbindliche Anfrage. <a href="/kontakt">Kontakt</a></p>`}
  </div>
  <div class="ac-outline">
   <h3>Das probierst du aus</h3>
   <ol aria-label="Die fünf Kurslektionen">${topics.map(([title,copy,min])=>`<li><div><strong>${title}</strong><span>${min} Min.</span></div><p>${copy}</p></li>`).join('')}</ol>
   <p>Mit Mengenrechner, Küchenquiz, Degustationsbuch und einem ausfüllbaren Kursheft mit zehn Seiten.</p>
   <details class="ac-info">
    <summary>Wie starte ich den Kurs? ${icon('chevron')}</summary>
    <p>Lade die Kursdatei herunter und öffne sie im Browser. Du bestimmst das Tempo und kannst das Kursheft als PDF speichern.</p>
    <p>Für deine Notizen nutzt du am besten dasselbe Gerät und denselben Browser. Du kannst sie auch exportieren.</p>
   </details>
   <details class="ac-info">
    <summary>Was brauche ich dafür? ${icon('chevron')}</summary>
    <p>Die Zutaten besorgst du selbst. Für den Anfang reichen ein Apfel, Apfelessig und Apfelbalsamico.</p>
    <p>Für die weiteren Lektionen brauchst du Nüsslisalat, Rapsöl, Senf, Salz, Hartkäse, Rüebli und Vanilleglace. Bitte für die Blindprobe jemanden, die Schälchen zu vertauschen.</p>
   </details>
  </div>
 </section>`;
}
