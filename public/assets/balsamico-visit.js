(()=>{
 document.documentElement.classList.add('js');
 const request=document.getElementById('BtDegustationRequest');
 const triggers=document.querySelectorAll('a[href="#BtDegustationRequest"]');
 const booking=document.getElementById('BtDegustationDialog');
 const panel=request?.querySelector('.bt-degu-panel');
 const slot=booking?.querySelector('[data-bt-degu-fields]');
 const chosenDate=document.getElementById('BtDegustationDate');
 const modal=Boolean(panel&&slot&&typeof booking.showModal==='function');
 let opener;
 if(modal){
  for(const trigger of triggers){trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-controls','BtDegustationDialog');}
  booking.querySelector('[data-bt-degu-close]')?.addEventListener('click',()=>booking.close());
  booking.addEventListener('close',()=>{request.append(panel);opener?.focus({preventScroll:true});opener=undefined;});
 }
 const show=(trigger,fromLink)=>{
  if(!request)return;
  if(modal){
   if(booking.open)return;
   opener=trigger;slot.append(panel);booking.showModal();chosenDate?.focus({preventScroll:true});return;
  }
  request.open=true;
  if(fromLink)request.scrollIntoView({block:'nearest',behavior:'instant'});
  if(fromLink)chosenDate?.focus({preventScroll:true});
 };
 for(const trigger of triggers)trigger.addEventListener('click',event=>{
  if(!request)return;
  event.preventDefault();show(trigger,true);
 });
 if(location.hash==='#BtDegustationRequest'&&request)request.open=true;
 const labels=document.querySelector('[data-bt-labels]');
 const dialog=document.querySelector('[data-bt-label-dialog]');
 if(labels&&typeof dialog?.showModal==='function'){
  labels.hidden=false;
  labels.addEventListener('click',()=>dialog.showModal());
  dialog.addEventListener('close',()=>labels.focus());
 }
 const form=document.getElementById('BtDegustationForm');
 const date=document.getElementById('BtDegustationDate');
 if(!form||!date)return;
 date.removeAttribute('placeholder');
 date.removeAttribute('maxlength');
 date.type='date';
 const today=()=>{const parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{
  timeZone:'Europe/Zurich',year:'numeric',month:'2-digit',day:'2-digit'
 }).formatToParts(new Date()).map(part=>[part.type,part.value]));
 return parts.year+'-'+parts.month+'-'+parts.day;};
 const setMin=()=>{date.min=today();};
 setMin();date.addEventListener('focus',setMin);
 form.addEventListener('submit',event=>{
  event.preventDefault();setMin();if(!form.reportValidity())return;
  const data=new FormData(form);const group=String(data.get('people')||'');if(!/^(?:[1-9]|10)$/.test(group))return;
  const selected=String(data.get('date')||'');
  if(selected&&(!/^\d{4}-\d{2}-\d{2}$/.test(selected)||selected<date.min))return;
  const body=['Guten Tag Biottos Lädeli','','Ich interessiere mich für eine private Balsamico-Degustation.','','Anzahl Personen: '+group];
  if(selected)body.push('Wunschtermin: '+selected.split('-').reverse().join('.'));
  body.push('','Freundliche Grüsse');
  window.location.href='mailto:'+form.dataset.recipient+'?subject='+form.dataset.subject+'&body='+encodeURIComponent(body.join('\n'));
 });form.hidden=false;
})();
