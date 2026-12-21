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
 title:'Sortenbuch – Apfelsorten aus Maischhausen',
 description:'Entdecke die Apfelsorten von Biottos Lädeli im Thurgau. Vergleiche Geschmack, Saison und Verwendung vom Gelbjoggler bis zur Goldparmäne.',
 content:`<section class="container sb-book">
 <header><p class="sb-overline">Maischhausen · Thurgau</p><h1>Unser <em>Sortenbuch</em></h1>
 <p>Bei uns heisst der Gelbjoggler einfach Regenapfel. Welche Namen kennst du aus deinem Garten?</p></header>
 <div class="sb-find" hidden><label for="sb-search">Apfelsorten entdecken</label><input id="sb-search" type="search" placeholder="Name, Aroma oder Verwendung"><output aria-live="polite"></output></div>
 <p class="sb-intro">Beim Degustieren kannst du zwei Aromen vergleichen. Achte auf die feine Säure des Elstar und die Himbeernote des Berner Rosen.</p>
 ${[true,false].map(show=>`<section class="sb-part"><h2>${show?'Am Baum und im Anschnitt':'Weitere Sorten vom Hof'}</h2><div class="sb-grid">${fruit.filter(x=>Boolean(x.images.length)===show).sort((a,b)=>order(a)-order(b)).map(entry).join('')}</div></section>`).join('')}
 <aside class="sb-end"><p class="sb-overline">Vom Baum ins Glas</p><h2>33 Apfelsorten. Ein Balsamico.</h2><p>Dieses Buch zeigt eine Auswahl aus unserer Hofliste. Die Sortenfotos stammen aus anderen Obstgärten und Sammlungen.</p><p>Welche Äpfel in einer bestimmten Flasche stecken, hängt von der Mischung ab. Frag uns bei der Degustation nach den Sorten in deinem Glas.</p><a href="/produkte/apfelbalsamico">Unseren Apfelbalsamico entdecken</a> · <a href="/genussreise-maischhausen">Degustation in Maischhausen</a></aside>
 <details class="sb-sources"><summary>Bildnachweise und Lizenzen</summary><p>Die verlinkten Aufnahmen sind über Wikimedia Commons verfügbar. National Fruit Collection, Brogdale: Contains public sector information licensed under the Open Government Licence v2.0. Die Bildausschnitte passen sich der Bildschirmgrösse an.</p></details></section>`
};
