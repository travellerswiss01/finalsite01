import tomatoes from './tomaten.json' with {type:'json'};

function tomato(x){
 const ref=x.source?new URL(x.source).hostname.replace(/^www\./,''):'';
 return `<article class="sb-entry">
 ${x.photo?photo(x,x.photo):''}<h3>${e(x.name)}</h3>
 <p>${e(x.taste)}</p>
 ${ref?`<a href="${e(x.source)}">${x.photo?.caption==='Vergleichsbild'||['Sibirische','Basler Röteli','Froschkönig (orange)','Süsse von Ungarn'].includes(x.name)?'Zum Vergleich':'Sortenporträt'} bei ${e(ref)}</a>`:''}
 </article>`;
}
function chapter(title,items,id){
 return `<section class="sb-part" id="${id}"><h2>${title}</h2><div class="sb-grid">${items.map(tomato).join('')}</div></section>`;
}
import fruit from './sortenbuch.json' with {type:'json'};

const e=s=>String(s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
function photo(x,f){
 return `<figure><img loading="lazy" decoding="async" referrerpolicy="no-referrer" src="${e(f.img)}" alt="${e(x.name)} · ${e(f.caption)}"><figcaption><a href="${e(f.url)}">Foto · ${e(f.author)}</a> · <a href="${e(f.terms)}">${e(f.license)}</a></figcaption></figure>`;
}
function entry(x){
 const [main,...rest]=x.images;
 const label=x.name==='Gelbjoggler'?'Bei uns auch Regenapfel oder Regenöpfeli genannt. ':'';
 return `<article class="sb-entry">${main?photo(x,main):''}<h3>${e(x.name)}</h3><p>${label}${e(x.taste)}</p>
 <details><summary>Sortenporträt</summary><dl>${[['Herkunft',x.origin],['Saison',x.season],['Verwendung',x.use]].filter(a=>a[1]).map(([k,v])=>`<dt>${k}</dt><dd>${e(v)}</dd>`).join('')}</dl>
 ${rest.map(f=>photo(x,f)).join('')}<a href="${e(x.url)}">${x.name==='Gelbjoggler'?'Die beiden Fotos von Didier Zurn bei ProSpecieRara':'Mehr bei '+e(x.source)}</a></details></article>`;
}
const first=['Elstar','Boskoop','Idared','Klarapfel','James Grieve','Jonathan'];
const order=x=>first.includes(x.name)?first.indexOf(x.name):99;
export const book={
 title:'Sortenbuch – Äpfel und Tomaten aus Maischhausen',
 description:'Äpfel und Tomaten aus Maischhausen im Thurgau. Suche nach Sorten und Hofnamen, vergleiche Farben und Formen und entdecke Ideen für die Küche.',
 content:`<section class="container sb-book">
 <header><p class="sb-overline">Maischhausen · Thurgau</p><h1>Unser <em>Sortenbuch</em></h1>
 <p>Vom Regenapfel bis zur gestreiften Green Zebra. Entdecke die Früchte aus unserem Obstgarten und dem Tomatenanbau in Maischhausen.</p>
 <p><a href="#aepfel">Äpfel</a> · <a href="#tomaten">Tomaten</a></p></header>
 <div class="sb-find" hidden><label for="sb-search">Im Sortenbuch suchen</label><input id="sb-search" type="search" placeholder="Name, Aroma oder Verwendung"><output aria-live="polite"></output></div>
 <p id="aepfel" class="sb-intro">Beim Degustieren kannst du zwei Aromen vergleichen. Achte auf die feine Säure des Elstar und die Himbeernote des Berner Rosen.</p>
 ${[true,false].map(show=>`<section class="sb-part"><h2>${show?'Am Baum und im Anschnitt':'Weitere Sorten vom Hof'}</h2><div class="sb-grid">${fruit.filter(x=>Boolean(x.images.length)===show).sort((a,b)=>order(a)-order(b)).map(entry).join('')}</div></section>`).join('')}
 <aside class="sb-end"><p class="sb-overline">Vom Baum ins Glas</p><h2>33 Apfelsorten. Ein Balsamico.</h2><p>Dieses Buch zeigt eine Auswahl aus unserer Hofliste. Die Sortenfotos stammen aus anderen Obstgärten und Sammlungen.</p><p>Welche Äpfel in einer bestimmten Flasche stecken, hängt von der Mischung ab. Frag uns bei der Degustation nach den Sorten in deinem Glas.</p><a href="/produkte/apfelbalsamico">Unseren Apfelbalsamico entdecken</a> · <a href="/genussreise-maischhausen">Degustation in Maischhausen</a></aside>
 <section id="tomaten" class="sb-part">
 <header><p class="sb-overline">Aus unseren Hoflisten</p><h2>Tomaten aus Maischhausen</h2>
 <p>Woran erkennt man eine reife grüne Tomate? Und was unterscheidet eine Schwarze Krim von einer Schwarzen Cherry?</p>
 <p>Wir haben 20 Bezeichnungen aus drei Hoflisten zusammengetragen. Manche beschreiben nur die Fruchtform oder Farbe. Die Fotos stammen aus anderen Gärten und Sammlungen.</p>
 <a href="#sb-search">Zur Suche</a></header>
 ${chapter('Tomaten mit Sortennamen',tomatoes.slice(0,7),'tomatensorten')}
 <section class="sb-part"><p class="sb-intro">Bei diesen Hofnamen ist die genaue Sorte noch offen. Die Bilder zeigen Beispiele für Farbe, Form oder Wuchs.</p>
 ${chapter('Tomaten nach Farbe und Wuchs',tomatoes.slice(7,13),'tomatenfarben')}
 ${chapter('Weitere Namen von unseren Hofblättern',tomatoes.slice(13),'hofnamen')}</section>
 </section>
 <details class="sb-sources"><summary>Bildnachweise und Lizenzen</summary><p>Die verlinkten Aufnahmen sind über Wikimedia Commons verfügbar. National Fruit Collection, Brogdale: Contains public sector information licensed under the Open Government Licence v2.0. Die Bildausschnitte passen sich der Bildschirmgrösse an.</p></details></section>`
};
