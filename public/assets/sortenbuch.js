const bar=document.querySelector('.sb-find');
if(bar){
 const search=bar.querySelector('input'),out=bar.querySelector('output');
 const normal=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
 const entries=[...document.querySelectorAll('.sb-entry')].map(el=>[el,normal(el.textContent)]);
 function filter(){
  let n=0;
  const q=normal(search.value.trim());
  for(const [el,t] of entries){el.hidden=!t.includes(q);if(!el.hidden)n++}
  for(const section of document.querySelectorAll('.sb-part')) section.hidden=!section.querySelector('article:not([hidden])');
  out.textContent=n?(n===1?'1 Sorte':n+' Sorten'):'Keine Treffer. Versuche einen anderen Namen.';
 }
 bar.hidden=false;search.addEventListener('input',filter);filter();
}
