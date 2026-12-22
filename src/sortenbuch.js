import tomatoes from './tomaten.json' with {type:'json'};
import fruit from './sortenbuch.json' with {type:'json'};
const e=s=>String(s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');

const first=['Elstar','Boskoop','Idared','Klarapfel','James Grieve','Jonathan'];
const order=x=>first.includes(x.name)?first.indexOf(x.name):99;

const photos=x=>x.images||(x.photo?[x.photo]:[]);
const credits=[];
function photo(x,f){
 const priority=credits.length===0?'loading="eager" fetchpriority="high"':'loading="lazy"';
 const example=f.caption==='Vergleichsbild';
 credits.push(`<li><strong>${e(x.name)}</strong> · ${e(f.caption)}<br><a href="${e(f.url)}">${e(f.author)}</a> · <a href="${e(f.terms)}">${e(f.license)}</a></li>`);
 return `<figure><img ${priority} decoding="async" referrerpolicy="no-referrer" src="${e(f.img)}" alt="${example?'Vergleichsbild für '+e(x.name):e(x.name)+' · '+e(f.caption)}">${example?'<figcaption>Vergleichsbild</figcaption>':''}</figure>`;
}
function entry(x){
 const [main,...rest]=photos(x);
 const apple=!!x.images;
 const alias=x.name==='Gelbjoggler'?'Bei uns auch Regenapfel oder Regenöpfeli genannt. ':'';
 const short=x.name==='Berner Rose'?'Rosarot, dünnhäutig und saftig.':x.taste.split(/(?<=\.)\s/)[0];
 const more=main&&x.taste.startsWith(short)?x.taste.slice(short.length).trim():x.taste;
 const facts=apple?`<dl>${[['Herkunft',x.origin],['Saison',x.season],['Verwendung',x.use]].filter(([,v])=>v).map(([k,v])=>`<dt>${k}</dt><dd>${e(v)}</dd>`).join('')}</dl>`:'';
 const url=apple?x.url:x.source;
 const comparison=x.photo?.caption==='Vergleichsbild'||['Sibirische','Basler Röteli','Froschkönig (orange)','Süsse von Ungarn'].includes(x.name);
 const source=url?`<a class="sb-ref" href="${e(url)}">${comparison?'Zum Vergleich':'Quelle'} · ${e(apple?x.source:new URL(url).hostname.replace(/^www\./,''))}</a>`:'';
 return `<article class="sb-entry${main?'':' sb-plain'}">
 ${main?photo(x,main)+'<h3>'+e(x.name)+'</h3><p>'+e(short)+'</p>':''}
 <details><summary>${main?'Mehr erfahren':e(x.name)}</summary>
 ${alias||more?'<p>'+e(alias+more)+'</p>':''}${facts}
 ${rest.map(f=>photo(x,f)).join('')}${source}</details></article>`;
}
function group(id,title,list){
 return `<section class="sb-part" id="${id}"><h2>${title}</h2>${[true,false].map(show=>{
 const items=list.filter(x=>!!photos(x).length===show);
 return items.length?`<div class="sb-grid${show?'':' sb-list'}">${items.map(entry).join('')}</div>`:'';
 }).join('')}</section>`;
}
export const book={
 title:'Sortenbuch – Äpfel und Tomaten aus Maischhausen',
 description:'Äpfel und Tomaten aus Maischhausen im Thurgau. Suche nach Sorten und Hofnamen, vergleiche Farben und Formen und entdecke Ideen für die Küche.',

 content:`<section class="container sb-book sb-gallery">
 <header><p class="sb-overline">Maischhausen · Thurgau</p><h1>Unser Sortenbuch</h1>
 <nav aria-label="Zum Kapitel"><a href="#aepfel">Äpfel <span>${fruit.length}</span></a><a href="#tomaten">Tomaten <span>${tomatoes.length}</span></a></nav></header>
 <div class="sb-find" hidden><label for="sb-search" class="sr-only">Sortenbuch durchsuchen</label><input id="sb-search" type="search" placeholder="Sorte, Geschmack oder Verwendung"><output aria-live="polite"></output></div>
 <div id="aepfel"></div>
 ${group('apfelsorten','Äpfel',fruit.slice().sort((a,b)=>order(a)-order(b)))}
 <aside class="sb-end"><p class="sb-overline">Vom Baum ins Glas</p><h2>33 Apfelsorten.<br>Ein Balsamico.</h2><p>Das Sortenbuch zeigt eine Auswahl. Die Mischung variiert je nach Abfüllung.</p><a href="/produkte/apfelbalsamico">Apfelbalsamico entdecken&nbsp;→</a><a href="/genussreise-maischhausen">Zur Degustation&nbsp;→</a></aside>
 <section id="tomaten" class="sb-part">
 ${group('tomatensorten','Tomaten',tomatoes.slice(0,7))}
 <section class="sb-part sb-local"><p class="sb-overline">Hofnamen</p><p>Die genaue Sorte ist noch offen. Die Fotos zeigen vergleichbare Früchte.</p>
 ${group('tomatenfarben','Farbe und Wuchs',tomatoes.slice(7,13))}
 ${group('hofnamen','Weitere Hofnamen',tomatoes.slice(13))}</section></section>
 <a class="sb-return" href="#sb-search">Zurück zur Suche ↑</a>
 <details class="sb-sources"><summary>Bildnachweise und Lizenzen</summary><p>Die Sortenfotos stammen aus anderen Gärten und Sammlungen auf Wikimedia Commons. Der Bildausschnitt passt sich dem Bildschirm an.</p><ol>${credits.join('')}</ol><p>National Fruit Collection, Brogdale: Contains public sector information licensed under the Open Government Licence v2.0.</p></details></section>`
};
