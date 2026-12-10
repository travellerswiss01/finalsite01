(()=>{const form=document.getElementById('BtDegustationForm');if(!form)return;
 form.addEventListener('submit',event=>{event.preventDefault();if(!form.reportValidity())return;
 const data=new FormData(form);const group=String(data.get('people')||'');if(!/^(?:[1-9]|10)$/.test(group))return;
 const body=['Guten Tag Biottos Lädeli','','Ich interessiere mich für eine private Balsamico-Degustation.','','Anzahl Personen: '+group,'Wunschtermin: '+String(data.get('date')||'').trim(),'','Freundliche Grüsse'].join(String.fromCharCode(10));
 window.location.href='mailto:'+form.dataset.recipient+'?subject='+form.dataset.subject+'&body='+encodeURIComponent(body);
 });form.hidden=false;})();
