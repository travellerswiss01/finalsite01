import {escape, icon} from '../catalog-ui.js';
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
 'Den Apfel erkennen', 'Die Salatsauce abstimmen', 'Zum Käse kombinieren',
 'Warme Gerichte verfeinern', 'Die eigene Blindprobe'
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

export function courseStart() {
 return `<section class="ac-start" id="schnupperlektion" aria-labelledby="probe-heading">
  <div class="ac-start-copy">
   <p class="ac-kicker">Biottos Lädeli · Thurgau</p>
   <h1>Essigakademie</h1>
   <h2 id="probe-heading">Was möchtest du ausprobieren?</h2>
   <p class="ac-start-intro">Wähle deine kostenlose Probelektion.</p>
   <div class="ac-samples">${samples.map(sample).join('')}</div>
   <div class="ac-course-actions"><a class="ac-button" href="#onlinekurs">Onlinekurs entdecken ${icon('arrow')}</a><a href="#themen">Frei stöbern</a></div>
  </div>
  <figure><img src="/assets/biottos-josef-apfel-720.webp" width="720" height="464" alt="Sepp mit Apfel und Apfelbalsamico im Lädeli" fetchpriority="high" decoding="async">
  <figcaption>Sepp Zehnder · Maischhausen</figcaption></figure>
 </section>`;
}

export function courseOffer(email) {
 const subject='Essigakademie – Anfrage zum Kursstart';
 const message='Grüezi Sepp,\n\nich interessiere mich für den Onlinekurs «Essig & Balsamico mit Sepp». Bitte gib mir einmalig Bescheid, sobald der Kurs buchbar ist.\n\nVielen Dank und liebe Grüsse';
 const contact='mailto:'+email+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(message);
 return `<section class="ac-course" id="onlinekurs" tabindex="-1" aria-labelledby="course-heading">
  <div>
   <p class="ac-kicker">Onlinekurs · In Vorbereitung</p>
   <h2 id="course-heading">Essig &amp; Balsamico mit Sepp</h2>
   <p>Vom Nüsslisalat bis zur Glace lernst du in fünf Lektionen, wie du Süsse und Säure aufeinander abstimmst.</p>
   <p>Mit Mengenrechner, Küchenquiz und deinem persönlichen Degustationsbuch.</p>
   <p class="ac-course-fine">Digitaler Selbstlernkurs mit Kursheft zum Herunterladen. Die Zutaten besorgst du selbst.</p>
  </div>
  <div>
   <ol aria-label="Die fünf Kurslektionen">${topics.map(topic=>`<li>${topic}</li>`).join('')}</ol>
   <p class="ac-course-price">Einmalkauf geplant · Kein Abo</p>
   <a class="ac-button" href="${escape(contact)}">Kursstart per E-Mail anfragen ${icon('mail')}</a>
   <p class="ac-course-fine">Deine Mail-App öffnet eine unverbindliche Anfrage. Eine Buchung ist noch nicht möglich. <a href="/kontakt">Kontakt</a></p>
  </div>
 </section>`;
}
