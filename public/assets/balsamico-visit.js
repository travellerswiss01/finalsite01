(()=>{
 document.documentElement.classList.add('js');
 const request=document.getElementById('BtDegustationRequest');
 const trigger=document.querySelector('a[href="#BtDegustationRequest"]');
 const show=()=>{if(request)request.open=true;};
 trigger?.addEventListener('click',event=>{
  if(!request)return;event.preventDefault();show();
  if(location.hash!=='#BtDegustationRequest')history.replaceState(null,'','#BtDegustationRequest');
  const field=request.querySelector('select');field?.focus({preventScroll:true});
  if(matchMedia('(max-width: 749px)').matches&&field?.getBoundingClientRect().bottom>innerHeight)request.scrollIntoView({block:'nearest',behavior:'instant'});
 });
 if(location.hash==='#BtDegustationRequest')show();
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
