const bar=document.querySelector('.sb-find');
if(bar){
 const search=bar.querySelector('input'),out=bar.querySelector('output');
 const normal=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
 const entries=[...document.querySelectorAll('.sb-entry')].map(el=>[el,normal((el.closest('#tomaten')?'Tomaten ':'Apfel Äpfel ')+el.textContent)]);
 function filter(){
  let n=0;
  const q=normal(search.value.trim());
  for(const [el,t] of entries){el.hidden=!t.includes(q);if(!el.hidden)n++}
  for(const section of document.querySelectorAll('.sb-part')) section.hidden=!section.querySelector('article:not([hidden])');
  for(const el of document.querySelectorAll('#aepfel,.sb-end')) el.hidden=!!q;
  out.textContent=n?(n===1?'1 Eintrag':n+' Einträge'):'Keine Treffer. Versuche einen anderen Namen.';
 }
 for(const link of document.querySelectorAll('.sb-book header a[href="#tomaten"],.sb-book header a[href="#aepfel"]')){
  link.addEventListener('click',()=>{search.value='';filter()});
 }
 for(const img of document.querySelectorAll('.sb-entry img')){
    const unavailable=()=>{img.closest('figure').hidden=true};
    img.addEventListener('error',unavailable);
    if(img.complete&&!img.naturalWidth)unavailable();
  }
  bar.hidden=false;search.addEventListener('input',filter);filter();
}
