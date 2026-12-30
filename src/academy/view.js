import {availableCourse} from './booking.js';
import {courseStart,courseOffer} from './course.js';
import {journalSection} from './fermentation.js';
import {facts} from '../engravings.js';
import {journey, tasting} from './studio.js';
import lexiconData from './lexicon.json' with {type:'json'};
import regionalData from './regions.json' with {type:'json'};
import profiles from './profiles.json' with {type:'json'};
import {articles,articleUrl} from '../blog.js';
import {PRESS_PATH,pressReports} from '../discovery-pages.js';
import {card,escape,icon,EMAIL} from '../render.js';
import {diary,finder,tasteAtlas} from './tools.js';

export const academyPath = '/essigakademie';
export const academyDiaryPath = `${academyPath}/degustationsbuch`;
export const academySeeds = {...lexiconData,...regionalData,profiles};
const nav = [
  ['','Übersicht'], ['manufaktur','Manufaktur'], ['magazin','Magazin'], ['weltkarte','Weltkarte'],
  ['essigfinder','Essigfinder'], ['geschmacksatlas','Geschmacksatlas'], ['degustationsbuch','Degustationsbuch'],
  ['lexikon','Lexikon'], ['manufakturen','Internationale Manufakturen'],
];
const route = (section='',slug='') => `${academyPath}${section?`/${section}`:''}${slug?`/${encodeURIComponent(slug)}`:''}`;
const date = value => `<time datetime="${escape(value)}">${escape(value.split('-').reverse().join('.'))}</time>`;
const regionUrl = slug => route('weltkarte',slug);
const makerUrl = slug => route('manufakturen',slug);
const sections = {lexikon:'lexicon',magazin:'magazine',weltkarte:'regions',manufakturen:'manufacturers'};
const productHandles = ['apfelbalsamico','birnen-balsamico','apfelessig','birnenessig','holunderbluten-essig','holunderbluetennessig','esencia-de-manzana','balsamico-duo'];
const productNotes = {
  apfelbalsamico:'Fruchtig-süss zu Hartkäse und Ofengemüse.',
  'birnen-balsamico':'Zu mildem Käse und Birnendesserts.',
  apfelessig:'Frische Säure für Vinaigrettes und Marinaden.',
  'balsamico-duo':'Apfel und Birne im direkten Vergleich.',
};
const journalHandles = ['was-in-unserem-apfelbalsamico-steckt','apfelbalsamico-fuenf-ideen'];
const journal = journalHandles.map(handle=>articles.find(item=>item.handle===handle)).filter(Boolean);

export function academyRoutes(data=academySeeds) {
  return [...nav.map(([section])=>route(section)),...Object.entries(sections).flatMap(([section,key])=>data[key].map(({slug})=>route(section,slug)))];
}

function link(url,label,kind='ac-textlink') {
  return `<a class="${kind}" href="${escape(url)}">${escape(label)} ${icon('arrow')}</a>`;
}

function cover(photo,{eager=false}={}) {
  if (!photo) return '';
  const {src,alt,credit,source,license,licenseUrl} = photo;
  return `<figure class="ac-cover"><img src="${escape(src)}" alt="${escape(alt)}" decoding="async" loading="${eager?'eager':'lazy'}"${eager?' fetchpriority="high"':''}>${credit?`<figcaption>${photo.context?escape(photo.context)+' · ':''}${source?`<a href="${escape(source)}">${escape(credit)}</a>`:escape(credit)}${license&&licenseUrl?` · <a href="${escape(licenseUrl)}">${escape(license)}</a>`:''}</figcaption>`:''}</figure>`;
}

function productCards(handles,products,heading='Passend aus dem Lädeli') {
  const catalog = new Map(products.map(p=>[p.handle,p]));
  const matched = [...new Set(handles)].map(handle=>catalog.get(handle)).filter(Boolean);
  if (!matched.length) return '';
  return `<section class="ac-product-section"><div class="ac-section-heading"><h2>${escape(heading)}</h2>${link('/sortiment?kategorie=Essig%20%26%20Balsamico','Essig im Sortiment')}</div><div class="pc-grid">${matched.map(p=>card(p,{context:'akademie',heading:3,copy:productNotes[p.handle]||p.description})).join('')}</div></section>`;
}

function deck(kicker,title,intro) {
  return `<header class="ac-deck">${kicker&&kicker!==title?`<p class="ac-kicker">${escape(kicker)}</p>`:''}<h1>${escape(title)}</h1><p class="ac-lead">${escape(intro)}</p></header>`;
}

function searchList(entries,{base,label,prefill='',productLink=false}) {
  const filtered = entries.filter(item=>searchText(`${item.title||item.name} ${item.intro}`).includes(searchText(prefill)));
  return `<form action="${base}" method="get" class="ac-search"><label>${label}<input type="search" name="q" value="${escape(prefill)}" maxlength="80"></label><button class="ac-secondary" type="submit">Suchen</button>${prefill?`<a href="${base}">Suche zurücksetzen</a>`:''}</form>
    ${filtered.length?`<div class="ac-index">${filtered.map(item=>`<article><h2><a href="${base}/${encodeURIComponent(item.slug)}">${escape(item.title||item.name)}</a></h2><details class="bt-brief"><summary>Kurz erklärt</summary><p>${escape(item.intro)}</p></details>${productLink?`<small>${escape(item.location)}</small>`:''}</article>`).join('')}</div>`:'<p role="status">Keine passenden Einträge gefunden.</p>'}`;
}

function searchText(value) {
  return value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu,'').trim();
}

function sources(entry) {
  return `<details class="ac-sources"><summary>Quellen und Stand</summary><ul>${entry.sources.map(source=>`<li><a href="${escape(source.url)}">${escape(source.title)}</a>${source.type?` <small>${escape(source.type)}</small>`:''}</li>`).join('')}</ul><p>Aktualisiert am ${date(entry.updated)}</p></details>`;
}

function feature(entry,crossLinks,extra='') {
  return `${cover(entry.image,{eager:true})}<div class="ac-reading">${entry.sections.map((section,i)=>`<details class="bt-reading"><summary><h2>${escape(section.title)}</h2></summary>${section.text.split(/\n\s*\n/).map(text=>`<p>${escape(text)}</p>`).join('')}</details>`).join('')}
    ${extra}${crossLinks.length?`<section class="ac-links"><h2>Weiterlesen</h2><ul>${crossLinks.map(item=>`<li>${link(item.href,item.label)}</li>`).join('')}</ul></section>`:''}${sources(entry)}</div>`;
}

function mapMarkup(regions) {
  const types = [...new Set(regions.flatMap(region=>region.types))].sort((a,b)=>a.localeCompare(b,'de-CH'));
  return `<section data-academy-map class="ac-map" aria-label="Essigweltkarte">
    <div class="ac-map-toolbar" data-map-tools hidden>
      <div class="ac-map-views" role="group" aria-label="Kartenausschnitt">
        <button type="button" data-map-view="europa">Europa</button>
        <button type="button" data-map-view="ostasien">Ostasien</button>
        <button type="button" data-map-view="welt" data-map-reset>Welt</button>
      </div>
      <details class="ac-map-refine">
        <summary><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 7h4m5 0h9M3 17h9m5 0h4"/><circle cx="9.5" cy="7" r="2.5"/><circle cx="14.5" cy="17" r="2.5"/></svg>Filter</summary>
        <div class="ac-map-controls">
          <label>Region suchen<input data-map-search type="search" placeholder="Land, Ort oder Essigart" disabled></label>
          <label>Essigart<select data-map-filter disabled><option value="">Alle Essigarten</option>${types.map(t=>`<option>${escape(t)}</option>`).join('')}</select></label>
          <button type="button" data-map-clear>Filter löschen</button>
        </div>
      </details>
    </div>
    <div class="ac-map-book">
      <div class="ac-map-frame">
        <div data-map-stage class="ac-map-stage"></div>
        <svg class="ac-map-compass" aria-hidden="true" viewBox="0 0 60 70"><g stroke="#193530" fill="#fff9e8" stroke-width="1"><circle cx="30" cy="40" r="21"/><circle cx="30" cy="40" r="17" fill="none" stroke-dasharray="1 2.33" stroke-width="2.6"/><path d="M15 25L45 55M15 55L45 25"/><path d="M30 13L34 36L56 40L34 44L30 67L26 44L4 40L26 36Z"/><path fill="#193530" d="M30 13V40L26 36ZM56 40H30L34 36ZM30 67V40L34 44ZM4 40H30L26 44Z"/><circle cx="30" cy="40" r="2.6"/></g><text x="30" y="11" text-anchor="middle" font-family="Georgia,serif" font-size="12" fill="#193530" stroke="#fff9e8" stroke-width="3" paint-order="stroke">N</text></svg>
        <div class="ac-map-zoom" role="group" aria-label="Zoom" hidden>
          <button type="button" data-map-zoom-in aria-label="Karte vergrössern" disabled>+</button>
          <button type="button" data-map-zoom-out aria-label="Karte verkleinern" disabled>−</button>
        </div>
      </div>
      <div class="academy-map-popup" hidden>
        <div class="ac-map-photo"></div>
        <div class="ac-map-story">
          <div class="ac-map-heading"><strong></strong><div class="ac-map-browse">
            <button type="button" data-map-prev aria-label="Vorherige Region">${icon('arrow')}</button>
            <button type="button" data-map-next aria-label="Nächste Region">${icon('arrow')}</button>
          </div></div>
          <small></small>
          <p></p>
          <a class="ac-map-link">Region entdecken ${icon('arrow')}</a>
        </div>
      </div>
    </div>
    <div class="ac-map-meta"><p data-map-status role="status"></p>
      <details class="ac-map-credit"><summary>Karte &amp; Bildnachweis</summary>
        <div><span data-map-credit></span>Kartengrundlage <a href="https://www.naturalearthdata.com/about/terms-of-use/">Natural Earth</a> 1:50 Mio. · Projektion <a href="https://doi.org/10.1080/17538947.2018.1501107">Equal Earth</a>. Die Punkte zeigen Orte aus unseren Beiträgen. Grenzen sind vereinfacht dargestellt.</div>
      </details>
    </div>
    <h2>Alle Regionen</h2><ul class="ac-region-list" data-map-regions>${regions.map(r=>`<li><a href="${regionUrl(r.slug)}" data-map-region="${escape(r.slug)}" data-map-iso="${escape(r.iso)}" data-map-lat="${escape(r.lat)}" data-map-lon="${escape(r.lon)}" data-map-types="${escape(r.types.join('|'))}" data-map-name="${escape(r.name)}" data-map-intro="${escape(r.intro)}" data-map-place="${escape(r.mapPlace||'')}" data-map-note="${escape(r.mapNote||'')}"><strong>${escape(r.name)}</strong><span>${escape(r.types.join(' · '))}</span>${icon('arrow')}</a>${r.image?`<template>${cover(r.image)}</template>`:''}</li>`).join('')}</ul></section>`;
}

function manuscript(products) {
  return `<div class="ac-manufacture">${cover({src:'/assets/biottos-josef-apfel-720.webp',alt:'Josef Zehnder mit einem Apfel in der Hand',credit:'Foto: Biottos Lädeli'},{eager:true})}
    <div class="ac-reading"><h2>Vom Apfel zum Balsamico</h2>${facts()}<p>Die Äpfel für unseren Essig ernten wir selbst. Zum Balsamico wird er mit der Fruchtsüsse von langsam eingekochtem Süssmost.</p>
    <p>${link(articleUrl(journal[0]),'Herstellung im Detail')}</p><h2>Bei uns in Maischhausen</h2><p>Biottos Lädeli liegt an der Hauptstrasse 90 in 8357 Guntershausen bei Aadorf. Bestellungen kannst du im Lädeli abholen. </p><p>${link('/kontakt','Kontakt und Abholung')}</p></div></div>
    ${journey()}
    ${productCards(productHandles,products,'Essig aus der Manufaktur')}
    <section class="ac-section ac-press"><h2>Über uns in der Presse</h2><ul>${pressReports.map(report=>`<li><p class="ac-kicker">${escape(report.outlet)} · ${date(report.date)}</p><h3><a href="${escape(report.url)}">${escape(report.title)}</a></h3></li>`).join('')}</ul>${link(PRESS_PATH,'Alle Medienberichte')}</section>`;
}

const orchard={src:'/assets/presse-apfelkisten.webp',alt:'Apfelernte in Holzkisten bei Biottos Lädeli'};
const apples={src:'/assets/garden-aepfel.jpg',alt:'Rote und gelbe Äpfel in Holzkisten auf dem Hof'};
const press={src:'/assets/hoffilm-most-poster.webp',alt:'Standbild aus dem Hoffilm «Vom Apfel zum Most»'};
const sepp={src:'/assets/biottos-josef-apfel-720.webp',alt:'Sepp Zehnder mit Apfel und Apfelbalsamico'};
function illustration(entry,data){
 if(entry.image)return entry.image;
 const region=entry.region||({reisessig:'japan',sherryessig:'spanien',weinessig:'frankreich','traditioneller-aceto-balsamico':'italien',holzfassreifung:'italien','fasszeit-jerez-und-modena':'spanien',balsamico:'italien'})[entry.slug];
 const scene=data.regions.find(r=>r.slug===region)?.image;
 if(scene)return {...scene,context:entry.region?'Region · '+data.regions.find(r=>r.slug===region).name:''};
 if(/apfelbalsamico|sensorische|zwei-essige/.test(entry.slug))return sepp;
 if(/gaerung|verfahren|sauerstoff|bakterien/.test(entry.slug))return press;
 return /frucht|apfel/.test(entry.slug)?apples:orchard;
}
function home(data,products,fermentation,booking) {
 const course=availableCourse(products);
 const paths=[
 ['essigfinder','In der Küche','Essig zum Gericht finden',orchard],
 ['manufaktur','In Maischhausen','Vom Apfel zum Balsamico',press],
 ['lexikon','Essiglexikon','Essig verstehen',apples],
 ['#probieren','Degustation','Mit Sepp probieren',sepp]
 ];
 return `${courseStart(course)}
 ${courseOffer(EMAIL,course,booking,course?card(course,{context:'academy-checkout',details:''}):'')}
 <a class="fg-link" href="#gaerprotokoll">Sechs Ansätze im Gärprotokoll <span aria-hidden="true">↓</span></a>
 <nav id="themen" aria-label="Direkt entdecken" class="ac-photos">${paths.map(([slug,kicker,title,image])=>`<a href="${slug.startsWith('#')?slug:route(slug)}">${cover(image)}<span class="ac-kicker">${kicker}</span><span class="ac-caption">${title}<span aria-hidden="true">→</span></span></a>`).join('')}</nav>
 <nav class="ac-shortcuts" aria-label="Mehr entdecken">${link(route('weltkarte'),'Weltkarte')}${link(route('magazin'),'Magazin')}${link('#aus-dem-laedeli','Unsere Essige')}</nav>
 ${journalSection(fermentation)}
 <section class="ac-section ac-kitchen" id="gericht"><p class="ac-kicker">Küchentipps</p><h2>Welcher Essig passt zu welchem Gericht?</h2>
 <details><summary>Nüsslisalat · Apfelessig</summary><p>Für zwei Personen einen Teelöffel Apfelessig mit einem halben Teelöffel Senf und einer Prise Salz verrühren. Zwei Teelöffel Rapsöl darunterschlagen.</p></details>
 <details><summary>Ofenrüebli · Apfelbalsamico</summary><p>Erst nach dem Rösten ein paar Tropfen darübergeben. Sind die Rüebli schon sehr süss, probiere stattdessen Apfelessig und Petersilie.</p></details>
 <details><summary>Käse · Birnen-Balsamico</summary><p>Zu würzigem Appenzeller passt ein Tropfen auf einer Baumnuss.</p>${link('/pages/genusswelt','Alle zwölf Käse entdecken')}</details></section>
 <section class="ac-section ac-origin" id="herstellung"><div><p class="ac-kicker">Handwerk</p><h2>Wie wird Apfelessig hergestellt?</h2><p>Hefen verwandeln den Zucker im Apfelsaft in Alkohol. Mit Sauerstoff machen Essigsäurebakterien daraus Essigsäure.</p>
 <div><p data-fact aria-live="polite">Unser Apfelessig reift rund drei Jahre. Erst dann geben wir den Apfeldicksaft dazu, den wir auf dem Holzherd aus Süssmost kochen.</p></div>${link('/apfelessig-apfelbalsamico','Apfelessig und Balsamico vergleichen')}</div></section>
 ${tasting().replace(/<img [^>]*>/,'')}
 <div id="aus-dem-laedeli">${productCards(productHandles.slice(0,3),products,'Aus unserer Manufaktur')||link('/sortiment','Unsere Essige')}</div>
 <section class="ac-section ac-travel"><p class="ac-kicker">Essigweltkarte</p><h2>Vom Thurgau bis Japan</h2>${cover(data.regions.find(r=>r.slug==='japan')?.image)}
 ${link(route('weltkarte'),'Alle Regionen entdecken','ac-button')} ${link(route('manufakturen'),'Manufakturen')}</section>
 <section class="ac-section ac-shortcuts">${link(route('geschmacksatlas'),'Geschmacksatlas')}${link(route('degustationsbuch'),'Degustationsbuch')}${link(route('magazin'),'Zum Magazin')}</section>`;
}

const pages = {
  '': ['Essigakademie','Essig aus dem Thurgau, internationale Traditionen, ein Essigfinder und ein persönliches Degustationsbuch.'],
  manufaktur: ['Unsere Manufaktur','Die Familie Zehnder verarbeitet Thurgauer Äpfel und Birnen in Maischhausen.'],
  magazin: ['Gourmet-Magazin','Küchenpraxis, Reifung und Essigkultur mit Quellen zum Weiterlesen.'],
  weltkarte: ['Essigweltkarte','Vom Apfel im Thurgau bis zum Reis in Japan.'],
  essigfinder: ['Essigfinder','Wähle dein Gericht und deinen Geschmack.'],
  geschmacksatlas: ['Geschmacksatlas','Vergleiche neun Merkmale deiner Lieblingsessige.'],
  degustationsbuch: ['Degustationsbuch','Sammle deine Eindrücke zu Essigen aus aller Welt.'],
  lexikon: ['Essiglexikon','Von der Gärung bis zur Reifung.'],
  manufakturen: ['Internationale Manufakturen','Betriebe und Herstellungsweisen im redaktionellen Porträt.'],
};

export function matchAcademy(pathname,data=academySeeds) {
  const parts = pathname.slice(academyPath.length).split('/').slice(1);
  const [section='',slug] = parts;
  if (parts.length>2 || !Object.hasOwn(pages,section) || (slug && !Object.hasOwn(sections,section))) return null;
  const entry = slug ? data[sections[section]].find(item=>item.slug===slug) : null;
  if (slug&&!entry) return null;
  return {section,entry};
}

export function academyPage({section,entry},params,data,products,fermentation) {
  const [title,description] = entry ? [entry.title||entry.name,entry.intro] : pages[section];
  const current = route(section,entry?.slug);
  const crumb = entry?`<p class="ac-back"><a href="${route(section)}">← ${escape(pages[section][0])}</a></p>`:'';
  const q = (params.get('q')||'').slice(0,80);
  const lexiconLinks = new Map(data.lexicon.map(({slug})=>[slug,route('lexikon',slug)]));
  const displayNames = new Map(data.lexicon.map(({slug,title})=>[slug,title]));
  let body;
  if (entry) {
    const related = (entry.related||[]).filter(slug=>lexiconLinks.has(slug)).map(slug=>({href:lexiconLinks.get(slug),label:displayNames.get(slug)}));
    if (section==='weltkarte') related.push(...entry.manufacturers.map(slug=>data.manufacturers.find(m=>m.slug===slug)).filter(Boolean).map(m=>({href:makerUrl(m.slug),label:m.name})),...(entry.iso==='CH'?[{href:route('manufaktur'),label:'Manufaktur von Biottos Lädeli'}]:[]));
    const region = section==='manufakturen' ? data.regions.find(region=>region.slug===entry.region) : null;
    if (region) related.push({href:regionUrl(region.slug),label:`Essigweltkarte · ${region.name}`});
    const extra = entry.website ? `<p>${link(entry.website,'Offizielle Website')}</p>` : '';
    body = feature({...entry,image:illustration(entry,data)},related,extra)+productCards(entry.products||[],products);
  } else {
    switch (section) {
      case '': body=home(data,products,fermentation,params.get('buchung')); break;
      case 'manufaktur': body=manuscript(products); break;
      case 'lexikon': body=searchList(data.lexicon,{base:route(section),label:'Lexikon durchsuchen',prefill:q}); break;
      case 'magazin': body=`${searchList(data.magazine,{base:route(section),label:'Magazin durchsuchen',prefill:q})}<section class="ac-section"><h2>Aus dem Lädeli</h2><div class="ac-stories">${journal.map(item=>`<article><h3>${link(articleUrl(item),item.title)}</h3></article>`).join('')}</div>${link(PRESS_PATH,'Medienberichte über Biottos Lädeli')}</section>`; break;
      case 'weltkarte': body=mapMarkup(data.regions); break;
      case 'manufakturen': body=searchList(data.manufacturers,{base:route(section),label:'Manufakturen suchen',prefill:q,productLink:true}); break;
      case 'essigfinder': body=finder(params,products,lexiconLinks,productCards); break;
      case 'geschmacksatlas': body=tasteAtlas(params,data.profiles,products,productCards); break;
      case 'degustationsbuch': body=diary(); break;
    }
  }
  const exercise = !entry&&({
    essigfinder:[orchard,'Apfelessig oder Apfelbalsamico?','Probier beide auf je einem Apfelschnitz. Welcher lässt die Frucht deutlicher schmecken?',route('geschmacksatlas'),'Profile vergleichen'],
    geschmacksatlas:[sepp,'Süsse und Säure','Gib einen Tropfen Balsamico auf ein Stück Brot. Was schmeckst du zuerst? Halte deinen Eindruck fest.',academyDiaryPath,'Ins Degustationsbuch'],
    degustationsbuch:[apples,'Zwei Äpfel im Vergleich','Nimm eine süsse und eine säuerliche Sorte. Gib auf beide denselben Essig und notiere, wie sich der Geschmack verändert.','/sortenbuch','Apfelsorten entdecken']
  })[section];
  if(exercise){
    const [photo,heading,tip,href,label]=exercise;
    body+=`<section class="ac-section ac-practice">${cover(photo)}<p class="ac-kicker">Zum Ausprobieren</p><h2>${heading}</h2><p>${tip}</p>${link(href,label)}</section>`;
  }
  const menu = `<details class="bt-menu"><summary> ${section?pages[section][0]:'Essigakademie'} <span>Alle Themen</span></summary><nav class="ac-nav" aria-label="Essigakademie"><ul><li><a href="/essigakademie#onlinekurs">Onlinekurs</a></li><li><a href="/essigakademie#gaerprotokoll">Gärprotokoll</a></li>${nav.map(([slug,label])=>`<li><a href="${route(slug)}"${slug===section?` aria-current="${entry?'location':'page'}"`:''}>${label}</a></li>`).join('')}</ul></nav></details>`;
  const topic = entry?'':'Biottos Essigakademie';
  const leadPhoto=!entry&&!q&&({magazin:sepp,lexikon:orchard,manufakturen:data.regions.find(r=>r.slug==='oesterreich')?.image})[section];
  const content = `<div class="academy ac-edition">${menu}<div class="ac-wrap">${crumb}${section?deck(topic,title,description):''}${leadPhoto?cover(leadPhoto,{eager:true}):''}${body}</div></div>`;
  const noindex = ['buchung','q','gericht-finden','vergleichen','profil'].some(key=>params.has(key));
  return {content,title,description:description.slice(0,160),path:current,noindex,article:entry&&section==='magazin'?{title,publishedAt:entry.updated}:undefined};
}
