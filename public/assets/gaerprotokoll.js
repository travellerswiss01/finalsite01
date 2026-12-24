const section=document.querySelector('#gaerprotokoll');
if(section){
 const grid=section.querySelector('.fg-grid');
 const state=section.querySelector('.fg-state');
 let busy=false;
 function status(live){
  state.dataset.live=String(live);
  const label=live?'Live verbunden':grid.children.length?'Letzter gespeicherter Stand':'Messwerte derzeit nicht verfügbar';
  if(state.textContent!==label)state.textContent=label;
 }
 async function refresh(){
  if(busy||document.hidden)return;
  busy=true;
  try{
   const response=await fetch('/api/gaerprotokoll',{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(10000)});
   if(!response.ok)throw Error();
   const {cards,live}=await response.json();
   if(!live)throw Error();
   const fragment=document.createElement('template');
   fragment.innerHTML=cards;
   const updated=fragment.content.querySelectorAll('.fg-batch');
   if(updated.length!==6)throw Error();
   for(const next of updated){
    const current=grid.querySelector('[data-batch="'+next.dataset.batch+'"]');
    if(!current){grid.append(next);continue;}
    next.querySelector('details').open=current.querySelector('details').open;
    if(current.isEqualNode(next))continue;
    const focused=current.contains(document.activeElement);
    current.replaceWith(next);
    if(focused)next.querySelector('summary').focus({preventScroll:true});
   }
   status(true);
  }catch{status(false);}
  finally{busy=false;}
 }
 if(state.dataset.live!=='true')refresh();
 setInterval(refresh,30000);
 document.addEventListener('visibilitychange',refresh);
 window.addEventListener('online',refresh);
 window.addEventListener('offline',()=>status(false));
}
