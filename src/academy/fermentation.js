import {escape} from '../catalog-ui.js';

const source='https://biottos-gaerprotokoll.biottoslaedeli.chatgpt.site/api/journal';
const ids=['0','1','2','3','4','5'];
const number=n=>String(Number(n.toFixed(3))).replace('.',',');
const signed=n=>(n>0?'+':n<0?'−':'')+number(Math.abs(n));
const date=({at,approx})=>at.slice(0,10).split('-').reverse().join('.')+
 (at.length===16?' · '+(approx?'ca. ':'')+at.slice(11):'');
const temperature=n=>n===null?'–':number(n)+' °C';
const volume=n=>n===null?'–':number(n)+' l';

function curve(rows){
 const recent=rows.slice(-20);
 if(recent.length<2)return '';
 const values=recent.map(r=>r.oe);
 const min=Math.min(...values),range=Math.max(...values)-min;
 const points=values.map((n,i)=>[5+140*i/(values.length-1),range?39-34*(n-min)/range:22].map(Math.round).join(','));
 const [x,y]=points.at(-1).split(',');
 return `<svg class="fg-curve" viewBox="0 0 150 44" aria-hidden="true">
 <path d="M5 41 L${points.join(' L')} V41 Z" fill="currentColor" opacity=".09"/>
 <polyline points="${points.join(' ')}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>
 <circle cx="${x}" cy="${y}" r="4" fill="currentColor"/></svg>`;
}

function panel(id,name,rows){
 const last=rows.at(-1),prev=rows.at(-2);
 const diff=prev?Number((last.oe-prev.oe).toFixed(2)):null;
 const jump=prev?.temp!=null&&last.temp!=null&&Math.abs(last.temp-prev.temp)>=10;
 const change=diff===null?'Erste Messung':diff===0?'Unverändert':(diff>0?'Anstieg ':'Rückgang ')+signed(diff)+' °Oe';
 return `<article class="fg-batch" data-batch="${id}">
 <header><img width="66" height="66" src="/assets/gaer-${id}.webp" alt="" decoding="async">
 <div><h3>${escape(name)}</h3><time datetime="${last.at}">${date(last)}</time></div></header>
 <div class="fg-reading"><strong>${number(last.oe)} <small>°Oe</small></strong>${curve(rows)}</div>
 <p class="fg-change${diff>0?' fg-alert':''}">${change}</p>
 <p class="fg-meta">${last.temp===null?'Temperatur offen':temperature(last.temp)}${jump?` <span class="fg-alert">(${signed(last.temp-prev.temp)} °C)</span>`:''} · ${last.vol===null?'Volumen offen':volume(last.vol)}</p>
 <details><summary>Messverlauf (${rows.length})</summary>
 <table aria-label="Messungen für ${escape(name)}, neueste zuerst">
 <thead><tr><th scope="col">Messzeit</th><th scope="col">°Oe</th><th scope="col">°C</th><th scope="col">Liter</th></tr></thead>
 <tbody>${rows.slice().reverse().map(row=>`<tr><th scope="row">${date(row).replace(' · ','<br>')}</th><td>${number(row.oe)}</td><td>${row.temp===null?'–':number(row.temp)}</td><td>${row.vol===null?'–':number(row.vol)}</td></tr>`).join('')}</tbody></table></details></article>`;
}

// Render only the six public batches. Never proxy request headers, notes or raw records.
export function cardsFor(book){
 if(book?.readOnly!==true||!Array.isArray(book.batches)||!Array.isArray(book.entries))throw Error('Kein öffentliches Protokoll');
 return ids.map(id=>{
  const batch=book.batches.find(b=>b.id===id);
  const rows=book.entries.filter(r=>r.batch===id).sort((a,b)=>a.at.localeCompare(b.at));
  if(!batch||typeof batch.name!=='string'||!rows.length||rows.some(r=>
    !/^\d{4}-\d\d-\d\d(T\d\d:\d\d)?$/.test(r.at)||!Number.isFinite(r.oe)||
    [r.temp,r.vol].some(v=>v!==null&&!Number.isFinite(v))))throw Error('Unvollständiger Ansatz');
  return panel(id,batch.name,rows);
 }).join('');
}

export function journalReader(fetchPublic=fetch){
 let lastGood='',checked=0;
 return async()=>{
  if(lastGood&&Date.now()-checked<8000)return {cards:lastGood,live:true};
  try {
   const response=await fetchPublic(source,{headers:{Accept:'application/json'},credentials:'omit',signal:AbortSignal.timeout(4000)});
   if(!response.ok)throw Error('Protokoll nicht erreichbar');
   const cards=cardsFor(await response.json());
   lastGood=cards;
   checked=Date.now();
   return {cards,live:true};
  }catch{
   return {cards:lastGood,live:false};
  }
 };
}

export function journalSection({cards='',live=false}={}){
 return `<section class="ac-section fg" id="gaerprotokoll" aria-labelledby="fg-title">
 <p class="ac-kicker">Aus der Manufaktur in Maischhausen</p>
 <div class="fg-heading"><h2 id="fg-title">Gärprotokoll</h2>
 <span class="fg-state" role="status" data-live="${live}">${live?'Live verbunden':cards?'Letzter gespeicherter Stand':'Messwerte derzeit nicht verfügbar'}</span></div>
 <p class="fg-intro">Wie verändert sich der Most von Tag zu Tag? Wir messen unsere sechs Ansätze von Hand. Neue Einträge erscheinen hier automatisch.</p>
 <div class="fg-grid">${cards}</div>
 <p class="fg-key">°Oe steht für Grad Öchsle. Der Wert zeigt die Dichte im Vergleich zu Wasser. Während der Gärung sinkt er meistens. Wir vergleichen jeweils die beiden letzten Messungen. Temperaturänderungen ab 10 °C stehen in Klammern.</p>
 </section>`;
}
