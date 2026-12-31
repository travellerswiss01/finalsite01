import {cartVariantId, createFallbackCart, shopifyCartUrl} from './cart-fallback.js?v=3';
import {clampQuantity, previewCart, quantityBounds} from './cart-quantity.js?v=1';

const drawer=document.getElementById('CartDrawer');
const status=document.getElementById('CartStatus');
const confirmation=document.querySelector('[data-cart-confirmation]');
const confirmationText=confirmation?.querySelector('[data-cart-confirmation-text]');
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=value=>`CHF ${Number(value.amount).toLocaleString('de-CH',{minimumFractionDigits:2,maximumFractionDigits:2})}`;
let busy=false,cart=null,opener,oldOverflow='',confirmationTimer,cartVersion=0;
const pendingQuantities=new Map();
const learnedLimits=new Map();
const editingQuantities=new WeakSet();
let quantityTimer,quantitySave;
async function api(path,data){
 const response=await fetch(path,{credentials:'same-origin',cache:'no-store',headers:data?{'Content-Type':'application/json'}:{},method:data?'POST':'GET',...(data?{body:JSON.stringify(data)}:{})});
 let payload;try{payload=await response.json();}catch{throw new Error('Die Verbindung ist unterbrochen. Bitte lade den Warenkorb erneut.');}
 if(!response.ok)throw Object.assign(new Error(payload.error||'Die Änderung konnte nicht gespeichert werden.'),{status:response.status});return payload;
}
const fallbackCart=createFallbackCart(async ()=>(await api('/api/catalog')).products);

function offerShopifyCart(target,err,lines,greetingCard=''){
 target.textContent=err.message;
 if(err.status&&err.status<500)return;
 const url=shopifyCartUrl(lines,{cartPage:true});
 if(!url)return;
 const native=document.createElement('a');
 native.href=url;
 native.className='bt-shopify-cart-fallback';
 native.textContent='Auswahl im Warenkorb öffnen';
 target.append(' ',native);
 if(greetingCard)target.append(' Deine Grusskarte wird dabei nicht übertragen.');
}
function acknowledgeAdd(){
 if(!confirmation||drawer?.open)return;
 if(confirmationText)confirmationText.textContent='Im Warenkorb';
 if(status)status.textContent=`Hinzugefügt. ${cart.totalQuantity} Artikel im Warenkorb.`;
 confirmation.hidden=false;
 clearTimeout(confirmationTimer);
 confirmationTimer=setTimeout(()=>{
  if(!confirmation.contains(document.activeElement))confirmation.hidden=true;
 },5800);
}

async function addToCart(lines,greetingCard=''){
 if(!await flushQuantities())throw new Error('Bitte prüfe zuerst die Mengen im Warenkorb.');
 const previousQuantity=cart?.totalQuantity||0;
 let result;
 if(fallbackCart.active){
  result=await fallbackCart.add(lines,null,greetingCard);
 }else{
  try{
   result=await api('/api/cart/add',{lines,...(greetingCard?{greetingCard}:{})});
  }catch(err){
   if(err.status&&err.status<500)throw err;
   result=await fallbackCart.add(lines,cart,greetingCard);
  }
 }
 renderCart(result.cart,result.warnings);
 if(cart.totalQuantity<=previousQuantity&&result.warnings?.length){
  throw Object.assign(new Error(result.warnings.map(warning=>warning.message).join(' ')),{status:422});
 }
 acknowledgeAdd();
}
function cartLine(line){
 const variant=line.merchandise;
 const title=variant.product.title;
 const size=/^default(?: title)?$/i.test(variant.title)?'':variant.title.replace(/(\d)(ml|l)\b/gi,'$1 $2');
 const label=escape([title,size].filter(Boolean).join(' · '));
 const url='/produkte/'+encodeURIComponent(variant.product.handle)+
  (cartVariantId(variant.id)?'?variant='+cartVariantId(variant.id).split('/').pop():'');
 const name=variant.product.handle?'<a class="cart-row-title" href="'+url+'">'+escape(title)+'</a>':'<span class="cart-row-title">'+escape(title)+'</span>';
 const photo=variant.image?'<figure class="cart-line-photo"><a href="'+url+'"><img src="'+escape(variant.image.url)+'" width="90" height="90" alt="'+escape(variant.image.altText||title)+'" loading="lazy"></a>'+
  (variant.image.note?'<figcaption>'+escape(variant.image.note)+'</figcaption>':'')+'</figure>':'<span aria-hidden="true"></span>';
 return `<div class="cart-item" data-line="${escape(line.id)}" data-cart-variant="${escape(variant.id)}">${photo}<div>${name}${size?'<small>'+escape(size)+'</small>':''}<p data-line-total>${money(line.cost.totalAmount)}</p>
 <div class="quantity-controls"><button type="button" data-delta="-1" aria-label="Menge für ${label} verringern">−</button>
 <input type="number" inputmode="numeric" value="${line.quantity}" data-cart-quantity aria-label="Menge für ${label}">
 <button type="button" data-delta="1" aria-label="Menge für ${label} erhöhen">+</button></div><p class="cart-quantity-message" data-quantity-message></p>
 <button type="button" class="cart-remove" data-remove aria-label="Entfernen: ${label}">Entfernen</button></div></div>`;
}
function cartMarkup(value,inDrawer){
 const continueShopping=inDrawer?'<button class="cart-continue" type="button" data-cart-close>Weiter einkaufen</button>':'<a href="/sortiment">Weiter einkaufen</a>';
 if(!value?.totalQuantity)return '<p>Dein Warenkorb ist leer.</p>'+continueShopping;
 return `<div class="cart-form">${value.lines.nodes.map(cartLine).join('')}${value.note?`<p class="cart-note"><strong>Grusskarte / Bestellnotiz</strong><br>${escape(value.note).replace(/\n/g,'<br>')}</p>`:''}<div class="cart-summary"><p class="cart-total">Zwischensumme <strong data-cart-total>${money(value.cost.subtotalAmount)}</strong></p><p class="checkout-note">Abhol- und Lieferoptionen, Rabatte und allfällige Kosten werden beim Bezahlen angezeigt.</p><div class="cart-buttons"><button class="button cart-checkout" type="button" data-checkout>Zur Kasse</button>${continueShopping}</div></div></div>`;
}

function paintQuantities(){
 const view=previewCart(cart,line=>pendingQuantities.get(line.id)?.quantity??line.quantity);
 document.querySelectorAll('[data-cart-count]').forEach(el=>{el.textContent=view.totalQuantity;el.hidden=!view.totalQuantity;});
 document.querySelectorAll('[data-cart-total]').forEach(el=>{el.textContent=money({amount:view.amount});});
 for(const row of document.querySelectorAll('[data-line]')){
  const state=view.lines.get(row.dataset.line);
  const line=cart?.lines.nodes.find(item=>item.id===row.dataset.line);
  if(!state||!line)continue;
  const {quantity,amount}=state;
  const {minimum,maximum,step}=limitsFor(line);
  const input=row.querySelector('[data-cart-quantity]');
  input.min=minimum;input.max=Math.max(maximum,minimum);input.step=step;
  input.readOnly=maximum<minimum;
  if(!editingQuantities.has(input))input.value=quantity;
  row.querySelector('[data-delta="-1"]').setAttribute('aria-disabled',String(quantity<=minimum||maximum<minimum));
  row.querySelector('[data-delta="1"]').setAttribute('aria-disabled',String(quantity+step>maximum));
  row.querySelector('[data-line-total]').textContent=money({amount});
  row.querySelector('[data-quantity-message]').textContent=maximum<minimum?'Derzeit nicht verfügbar.':maximum<250&&quantity>=maximum?`Maximal ${maximum} Stück.`:'';
 }
}

function retainCartRows(container,lines){
 const rows=[...container.querySelectorAll('[data-line]')];
 if(!rows.length||rows.length!==lines.length)return false;
 if(!rows.every((row,index)=>row.dataset.line===lines[index].id||row.dataset.cartVariant===lines[index].merchandise.id))return false;
 rows.forEach((row,index)=>{row.dataset.line=lines[index].id;});
 return true;
}

function renderCart(value,warnings=[],retainRows=false){
 cart=value;cartVersion++;
 for(const selector of ['[data-cart-content]','[data-cart-page-content]']){
  for(const area of document.querySelectorAll(selector)){
   if(!retainRows||!retainCartRows(area,value?.lines.nodes||[]))area.innerHTML=cartMarkup(value,selector==='[data-cart-content]');
  }
 }
 paintQuantities();
 const message=warnings.map(w=>w.message).join(' ');document.querySelectorAll('[data-cart-message]').forEach(el=>{el.textContent=message;el.classList.toggle('cart-warning',Boolean(message));});
 if(status)status.textContent=`${value?.totalQuantity||0} Artikel im Warenkorb. ${message}`;
}
async function syncCart(retainRows=false){const version=cartVersion;const result=fallbackCart.active?await fallbackCart.read():await api('/api/cart');if(version===cartVersion)renderCart(result.cart,result.warnings,retainRows);return result.cart;}
function error(message){const active=drawer?.open?document.getElementById('CartError'):document.querySelector('[data-cart-page-error]');if(active)active.textContent=message;else if(status)status.textContent=message;}
function clearErrors(){document.querySelectorAll('#CartError,[data-cart-page-error]').forEach(el=>el.textContent='');}
function setBusy(value){busy=value;document.querySelectorAll('[data-cart-content],[data-cart-page-content]').forEach(el=>{el.setAttribute('aria-busy',String(value));el.querySelectorAll('button,input').forEach(control=>{if(value){control.dataset.previousDisabled=String(control.disabled);control.disabled=true;}else if(control.dataset.previousDisabled!==undefined){control.disabled=control.dataset.previousDisabled==='true';delete control.dataset.previousDisabled;}});});}

function limitsFor(line){
 return quantityBounds(line.merchandise,learnedLimits.get(line.merchandise.id));
}

function queueQuantity(line,value){
 const allowed=clampQuantity(value,limitsFor(line));
 if(allowed===null)return;
 if((pendingQuantities.get(line.id)?.quantity??line.quantity)!==allowed){
  clearErrors();
  if(!quantitySave&&allowed===line.quantity)pendingQuantities.delete(line.id);
  else pendingQuantities.set(line.id,{quantity:allowed,variantId:line.merchandise.id});
  clearTimeout(quantityTimer);
  if(!quantitySave&&pendingQuantities.size)quantityTimer=setTimeout(flushQuantities,160);
 }
 paintQuantities();
}

function findCartLine(lines,id,variantId){
 return lines.find(line=>line.id===id)||lines.find(line=>line.merchandise.id===variantId);
}

function rekeyQuantities(lines){
 for(const [id,entry] of [...pendingQuantities]){
  const line=findCartLine(lines,id,entry.variantId);
  if(line?.id===id)continue;
  pendingQuantities.delete(id);
  if(line)pendingQuantities.set(line.id,entry);
 }
}

async function saveQuantities(){
 let saved=true;
 while(pendingQuantities.size){
  const batch=[...pendingQuantities];
  const lines=batch.map(([id,{quantity}])=>({id,quantity}));
  try{
   const result=await commitQuantities(batch,lines);
   const returned=result.cart.lines.nodes;
   for(const [id,entry] of batch){
    const line=findCartLine(returned,id,entry.variantId);
    if(line&&line.quantity<entry.quantity)learnedLimits.set(entry.variantId,line.quantity);
    if(pendingQuantities.get(id)===entry)pendingQuantities.delete(id);
   }
   rekeyQuantities(returned);
   for(const [id,entry] of pendingQuantities){
    const line=returned.find(item=>item.id===id);
    const allowed=clampQuantity(entry.quantity,limitsFor(line));
    if(allowed===null||allowed===line.quantity)pendingQuantities.delete(id);
    else if(allowed!==entry.quantity)pendingQuantities.set(id,{...entry,quantity:allowed});
   }
   renderCart(result.cart,result.warnings,true);
  }catch(err){
   for(const [id,entry] of batch){if(pendingQuantities.get(id)===entry)pendingQuantities.delete(id);}
   await syncCart(true).catch(()=>{});
   rekeyQuantities(cart?.lines.nodes||[]);
   paintQuantities();
   error(err.message);
   saved=false;
  }
 }
 return saved;
}

async function commitQuantities(batch,lines){
 if(!fallbackCart.active){
  try{return await api('/api/cart/update',{lines});}
  catch(err){if(err.status&&err.status<500)throw err;}
 }
 const requested=batch.map(([,entry])=>({merchandiseId:entry.variantId,quantity:entry.quantity}));
 const check=requested.filter(item=>{
  const variant=cart.lines.nodes.find(line=>line.merchandise.id===item.merchandiseId)?.merchandise;
  return !Number.isInteger(variant?.quantityAvailable);
 });
 const validation=check.length?await api('/api/cart/validate-quantities',{lines:check}).catch(()=>null):null;
 const verified=new Map(validation?.lines?.map(item=>[item.merchandiseId,item.quantity]));
 const changes=requested.map(item=>[item.merchandiseId,verified.get(item.merchandiseId)??item.quantity]);
 const result=await fallbackCart.changeQuantities(changes,cart);
 if(validation?.warnings?.length)result.warnings.push(...validation.warnings);
 if(check.length&&!validation)result.warnings.push({message:'Shopify prüft die verfügbare Menge an der Kasse.'});
 return result;
}

function flushQuantities(){
 clearTimeout(quantityTimer);
 if(quantitySave)return quantitySave;
 if(!pendingQuantities.size)return Promise.resolve(true);
 quantitySave=saveQuantities().finally(()=>{quantitySave=null;});
 return quantitySave;
}
// Close the desktop list when tabbing beyond it or switching to the mobile layout.
const desktopNav=document.querySelector('.desktop-nav');
if(desktopNav){
 const closeGroups=()=>desktopNav.querySelectorAll('details[open]').forEach(group=>group.open=false);
 desktopNav.addEventListener('focusout',event=>{
  const group=event.target.closest('.nav-dropdown[open]');
  if(group && event.relatedTarget && !group.contains(event.relatedTarget))group.open=false;
 });
 window.matchMedia('(min-width: 1200px)').addEventListener('change',closeGroups);
 window.addEventListener('pagehide',closeGroups);
}

// Keep the server-rendered details usable even if scripts or modal dialogs are unavailable.
const mobileNav=document.querySelector('.mobile-nav');
if(mobileNav && typeof HTMLDialogElement!=='undefined' && HTMLDialogElement.prototype.showModal){
 const toggle=mobileNav.querySelector('summary');
 const panel=mobileNav.querySelector('.bt-menu');
 const menu=document.createElement('dialog');
 menu.id='MobileMenu';
 menu.setAttribute('aria-label','Hauptmenü');
 toggle.setAttribute('aria-controls',menu.id);
 toggle.setAttribute('aria-haspopup','dialog');
 menu.append(panel);
 document.body.append(menu);
 const closeButton=panel.querySelector('[data-nav-close]');
 closeButton.autofocus=true;
 const desktop=window.matchMedia('(min-width: 1200px)');
 function closeMenu(){
  if(!menu.open)return;
  menu.close();
  mobileNav.open=false;
  if(!desktop.matches)toggle.focus({preventScroll:true});
 }
 toggle.addEventListener('click',event=>{
  event.preventDefault();
  mobileNav.open=true;
  panel.querySelectorAll('details[open]').forEach(group=>group.open=false);
  menu.showModal();
  closeButton.focus({preventScroll:true});
  panel.querySelector('nav').scrollTop=0;
  menu.scrollTop=0;
 });
 menu.addEventListener('cancel',event=>{event.preventDefault();closeMenu();});
 menu.addEventListener('click',event=>{
  if(event.target===menu || event.target.closest('[data-nav-close],a'))closeMenu();
 });
 // Keep the newly selected group reachable as its predecessor collapses.
 panel.addEventListener('toggle',event=>{
  const group=event.target;
  if(!group.matches('details[open]'))return;
  group.querySelector('summary').scrollIntoView({block:'nearest',behavior:'instant'});
 },true);
 desktop.addEventListener('change',()=>{if(desktop.matches)closeMenu();});
 window.addEventListener('pagehide',closeMenu);
}

function openCart(trigger){
 if(!drawer||typeof drawer.showModal!=='function'){location.href='/warenkorb';return;}
 if(drawer.open)return;opener=trigger.closest('#MobileMenu')?document.querySelector('.header-actions .cart-link'):trigger;oldOverflow=document.body.style.overflow;drawer.showModal();document.body.style.overflow='hidden';
 if(confirmation)confirmation.hidden=true;
}
drawer?.addEventListener('close',()=>{document.body.style.overflow=oldOverflow;const focus=opener?.closest('[data-cart-confirmation]')?document.querySelector('.cart-link'):opener;focus?.focus({preventScroll:true});});
drawer?.addEventListener('click',e=>{if(e.target===drawer){const r=drawer.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)drawer.close();}});
const giftForm=document.getElementById('GiftConfigurator');
if(giftForm){
 const giftItems=[...giftForm.querySelectorAll('[data-gift-item]')];
 const giftSearch=document.querySelector('[data-gift-search-input]');
 const giftCount=giftForm.querySelector('[data-gift-count]');
 const giftTotal=giftForm.querySelector('[data-gift-total]');
 const giftSubmit=giftForm.querySelector('[data-gift-submit]');
 const giftError=giftForm.querySelector('[data-gift-error]');
 const giftMessage=document.querySelector('[data-gift-message]');
 const giftMessageCount=document.querySelector('[data-gift-message-count]');
 const selectedVariant=item=>{const control=item.querySelector('[data-gift-variant]');return control.tagName==='SELECT'?control.selectedOptions[0]:control;};
 const updateGiftBuilder=()=>{
  const query=(giftSearch?.value||'').trim().toLocaleLowerCase('de');
  let chosen=0,total=0;
  for(const item of giftItems){
   item.hidden=Boolean(query&&!item.dataset.giftSearch.includes(query));
   const checkbox=item.querySelector('[data-gift-select]');
   const control=item.querySelector('[data-gift-variant]');
   const quantity=item.querySelector('[data-gift-quantity]');
   const isSelected=checkbox.checked;
   control.disabled=!isSelected;quantity.disabled=!isSelected;
   if(isSelected){
    chosen++;
    const variant=selectedVariant(item);
    updateCardVariant(item,variant);
    item.querySelector('[data-gift-price]').textContent=money({amount:variant.dataset.price,currencyCode:variant.dataset.currency});
    total+=Number(variant.dataset.price)*Number(quantity.value||1);
   }
  }
  giftCount.textContent=`${chosen} ${chosen===1?'Produkt':'Produkte'} ausgewählt`;
  giftTotal.textContent=money({amount:total,currencyCode:'CHF'});
  giftSubmit.disabled=chosen===0||busy;
 };
 giftForm.addEventListener('click',e=>{
  if(e.target.closest('input,select,textarea,label,button,a,option'))return;
  const card=e.target.closest('[data-gift-item]');
  const checkbox=card?.querySelector('[data-gift-select]');
  if(checkbox&&!checkbox.disabled)checkbox.click();
 });
 giftForm.addEventListener('change',e=>{if(e.target.matches('[data-gift-select],[data-gift-variant],[data-gift-quantity]'))updateGiftBuilder();});
 giftForm.addEventListener('input',e=>{if(e.target.matches('[data-gift-quantity]'))updateGiftBuilder();});
 giftSearch?.addEventListener('input',updateGiftBuilder);
 giftMessage?.addEventListener('input',()=>{giftMessageCount.textContent=`${giftMessage.value.length} / 500`;});
 document.querySelectorAll('[data-greeting-preset]').forEach(button=>button.addEventListener('click',()=>{
  const addition=button.dataset.greetingPreset;
  const prefix=giftMessage.value.trim()?`${giftMessage.value.trim()}\n\n`:'';
  giftMessage.value=`${prefix}${addition}`.slice(0,500);
  giftMessage.dispatchEvent(new Event('input',{bubbles:true}));
  giftMessage.focus();
 }));
 giftForm.addEventListener('submit',async e=>{
  e.preventDefault();if(busy)return;
  const lines=giftItems.filter(item=>item.querySelector('[data-gift-select]').checked).map(item=>({merchandiseId:selectedVariant(item).value,quantity:Number(item.querySelector('[data-gift-quantity]').value)}));
  if(!lines.length)return;
  giftError.textContent='';clearErrors();setBusy(true);giftForm.setAttribute('aria-busy','true');giftSubmit.disabled=true;giftSubmit.textContent='Wird hinzugefügt …';
  try{await addToCart(lines,giftMessage?.value.trim()||'');}
  catch(err){await syncCart().catch(()=>{});offerShopifyCart(giftError,err,lines,giftMessage?.value.trim()||'');}
  finally{setBusy(false);giftForm.removeAttribute('aria-busy');giftSubmit.textContent='In den Warenkorb';updateGiftBuilder();}
 });
 updateGiftBuilder();
}
async function removeCartLine(lineId){
 if(busy)return;clearErrors();setBusy(true);
 const variantId=cart?.lines.nodes.find(line=>line.id===lineId)?.merchandise.id;
 try{
  if(!await flushQuantities())return;
  const line=findCartLine(cart?.lines.nodes||[],lineId,variantId);
  if(!line)return;
  let result;
  if(!fallbackCart.active){
   try{result=await api('/api/cart/remove',{lineId:line.id});}
   catch(err){if(err.status&&err.status<500)throw err;}
  }
  result??=await fallbackCart.changeQuantities([[line.merchandise.id,0]],cart);
  renderCart(result.cart,result.warnings);
  const focusRoot=drawer?.open?drawer:document;
  (focusRoot.querySelector('[data-checkout]')||drawer?.querySelector('[data-cart-close]'))?.focus({preventScroll:true});
 }
 catch(err){await syncCart().catch(()=>{});error(err.message);}
 finally{setBusy(false);}
}
document.addEventListener('submit',async e=>{
 const form=e.target.closest('.product-form');
 if(form){
  e.preventDefault();if(busy)return;clearErrors();setBusy(true);
  const button=form.querySelector('button[type=submit]');const formError=form.querySelector('.form-error');
  button.disabled=true;form.setAttribute('aria-busy','true');formError.hidden=true;
  const data=new FormData(form);
  const lines=[{merchandiseId:cartVariantId(data.get('variantId')||data.get('id')),quantity:Number(data.get('quantity')||1)}];
  try{await addToCart(lines);}
  catch(err){offerShopifyCart(formError,err,lines);formError.hidden=false;}
  finally{setBusy(false);button.disabled=form.querySelector('[data-variant-select]')?.selectedOptions[0]?.dataset.available==='false';form.removeAttribute('aria-busy');}
 }
 if(e.target.id==='InquiryForm'){
  e.preventDefault();const data=new FormData(e.target);const labels={date:'Datum',location:'Ort',guests:'Anzahl Gäste',occasion:'Anlass'};const details=[...data.entries()].filter(([key])=>!['name','email','message'].includes(key)).map(([key,value])=>`${labels[key]||key}: ${value}`);const body=[`Name: ${data.get('name')}`,`E-Mail: ${data.get('email')}`,...details,'',String(data.get('message')||'')].join('\n');const subject=e.target.dataset.subject||'Anfrage an Biottos Lädeli';location.href=`mailto:biottoslaedeli@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
 }
});
document.addEventListener('click',async e=>{
 if(e.target.closest('[data-cart-close]'))drawer?.close();
 const regularClick=e.button===0&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey;
 const basket=e.target.closest('[data-cart-add]');
 if(basket&&regularClick){
  e.preventDefault();if(busy)return;
  let basketError=basket.parentElement.querySelector('[data-basket-error]');
  if(!basketError){basketError=document.createElement('p');basketError.dataset.basketError='';basketError.className='form-error';basketError.setAttribute('role','alert');basket.after(basketError);}
  const lines=[{merchandiseId:cartVariantId(basket.dataset.cartAdd),quantity:1}];
  basketError.textContent='';clearErrors();setBusy(true);basket.setAttribute('aria-busy','true');
  try{await addToCart(lines);}
  catch(err){offerShopifyCart(basketError,err,lines);}
  finally{setBusy(false);basket.removeAttribute('aria-busy');}
  return;
 }
 const trigger=e.target.closest('[data-cart-open]');
 if(trigger&&regularClick){e.preventDefault();clearErrors();openCart(trigger);if(busy||cart)return;setBusy(true);try{await syncCart();}catch(err){error(err.message);}finally{setBusy(false);}}
 const row=e.target.closest('[data-line]');
 if(row&&e.target.closest('[data-remove]'))await removeCartLine(row.dataset.line);
 const delta=e.target.closest('[data-delta]');
 if(row&&delta&&!busy){
  const line=cart?.lines.nodes.find(item=>item.id===row.dataset.line);
  if(line){
   const current=pendingQuantities.get(line.id)?.quantity??line.quantity;
   if(delta.getAttribute('aria-disabled')!=='true')queueQuantity(line,current+Number(delta.dataset.delta)*limitsFor(line).step);
  }
 }
 if(e.target.closest('[data-checkout]')){
  if(busy)return;clearErrors();setBusy(true);
  try{
   if(!await flushQuantities())return;
   const checkoutUrl=fallbackCart.active?(await fallbackCart.read()).cart.checkoutUrl:(await api('/api/cart/checkout',{})).checkoutUrl;
   if(!checkoutUrl)throw new Error('Bitte prüfe die verfügbaren Varianten in deinem Warenkorb.');
   const target=new URL(checkoutUrl,location.origin);
   const language=document.documentElement.dataset.shopLanguage;
   if(['fr','it','en','de'].includes(language))target.searchParams.set('locale',language);
   location.assign(target.href);
  }catch(err){await syncCart().catch(()=>{});error(err.message);}
  finally{setBusy(false);}
 }
 if(!e.target.closest('.nav-dropdown'))document.querySelectorAll('.nav-dropdown[open]').forEach(el=>el.open=false);
 if(!e.target.closest('.mobile-nav')&&!document.querySelector('#MobileMenu[open]'))document.querySelectorAll('.mobile-nav[open]').forEach(el=>el.open=false);
});

function editQuantity(input,commit){
 if(busy)return;
 const line=cart?.lines.nodes.find(item=>item.id===input.closest('[data-line]')?.dataset.line);
 if(!line)return;
 const value=input.valueAsNumber;
 if(commit)editingQuantities.delete(input);
 else editingQuantities.add(input);
 if(Number.isSafeInteger(value)&&value>=1)queueQuantity(line,value);
 else if(commit)paintQuantities();
 if(commit)void flushQuantities();
}

document.addEventListener('input',e=>{
 if(e.target.matches('[data-cart-quantity]'))editQuantity(e.target,false);
});
document.addEventListener('focusin',e=>{
 if(e.target.matches('[data-cart-quantity]')&&!e.target.readOnly)e.target.select();
});
document.addEventListener('focusout',e=>{
 if(e.target.matches('[data-cart-quantity]')&&editingQuantities.has(e.target))editQuantity(e.target,true);
});
// Sync every representation of the selection, including links used before checkout.
function updateCardVariant(root,option){
 const data=option.dataset;
 const id=option.value.split('/').pop();
 if(root.dataset.selection===id)return;
 root.dataset.selection=id;
 const pack=root.querySelector('[data-pack]');
 if(pack)pack.textContent=data.title||'Variante';
 for(const anchor of root.querySelectorAll('[data-pc-link]')){
  const url=new URL(anchor.href);
  url.searchParams.set('variant',id);
  anchor.href=url.pathname+url.search;
 }
 const photo=root.querySelector('[data-photo]');
 const img=photo?.querySelector('img');
 if(img&&data.image){
  const source=new URL(data.image);
  photo.href=source.href;
  const resized=width=>{source.searchParams.set('width',width);return source.href;};
  img.srcset=[320,600,900,1200].map(w=>`${resized(w)} ${w}w`).join(', ');
  img.src=resized(600);
  img.alt=data.alt||img.alt;
 }
 const note=root.querySelector('[data-card-image-note]');
 const text=data.imageNote?.startsWith('Abgebildet:')?data.imageNote:'';
 if(note){note.hidden=!text;note.textContent=text;}
}

let photoDialog;
document.addEventListener('click',e=>{
 const link=e.target.closest('[data-photo]');
 if(!link||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey||e.button!==0||!window.HTMLDialogElement)return;
 e.preventDefault();
 if(!photoDialog){
  photoDialog=document.createElement('dialog');
  photoDialog.className='pc-lightbox';
  photoDialog.setAttribute('aria-labelledby','PhotoCaption');
  const close=document.createElement('button');
  close.type='button';close.textContent='×';close.setAttribute('aria-label','Foto schliessen');
  close.addEventListener('click',()=>photoDialog.close());
  const caption=document.createElement('p');caption.id='PhotoCaption';
  photoDialog.append(close,document.createElement('img'),caption);
  photoDialog.addEventListener('click',event=>{if(event.target===photoDialog)photoDialog.close();});
  document.body.append(photoDialog);
 }
 const photo=photoDialog.querySelector('img');
 photo.src=link.href;
 photo.alt=link.querySelector('img').alt;
 photoDialog.querySelector('p').textContent=photo.alt;
 photoDialog.showModal();
});

document.addEventListener('change',e=>{
 if(e.target.matches('[data-cart-quantity]'))editQuantity(e.target,true);
 if(e.target.matches('[data-variant-select]')){
  const option=e.target.selectedOptions[0];const card=e.target.closest('.product-card');const root=card||e.target.closest('.product-detail');
  if(!root)return;
  root.querySelector('[data-price]').textContent=option.dataset.price;
  if(card)updateCardVariant(root,option);

  root.querySelector('.bt-choerbli-contents')?.querySelectorAll('[data-set-variant]').forEach(list=>{list.hidden=list.dataset.setVariant!==option.value;});
  const gallery=root.querySelector('[data-product-gallery]');
  if(gallery){
   const thumbs=[...gallery.querySelectorAll('[data-gallery-image]')];
   const size=option.dataset.gallerySize||'';
   gallery.dataset.selectedSize=size;
   const sameSize=size?thumbs.filter(item=>item.dataset.gallerySize===size):[];
   const requested=e.detail?.galleryThumb;
   const matching=sameSize.includes(requested)?requested:sameSize.find(item=>item.dataset.galleryLabel.endsWith('Vorderseite'))||sameSize[0];
   const thumb=matching||thumbs.find(item=>item.dataset.galleryImage===option.dataset.image)||thumbs[0];
   if(thumb) showGalleryPhoto(gallery,thumb);
  }
  else if(!card){const image=root.querySelector('.detail-main-image');if(image&&option.dataset.image){image.removeAttribute('srcset');image.src=option.dataset.image;image.alt=option.dataset.alt||image.alt;} const note=root.querySelector('[data-card-image-note]');if(note){note.textContent=option.dataset.imageNote||'';note.hidden=!note.textContent;}}
  const button=e.target.closest('form').querySelector('button[type="submit"]');
  if(button){button.disabled=option.dataset.available!=='true';const caption=card?button.querySelector('[data-buy-text]'):button;caption.textContent=option.dataset.pricePending==='true'?'Preis folgt':button.disabled?'Ausverkauft':button.dataset.purchaseLabel||'In den Warenkorb';}
  const stock=root.querySelector('[data-bt-stock]'),pickup=root.querySelector('[data-bt-pickup]');
  if(stock)stock.textContent=option.dataset.pricePending==='true'?'Preis folgt':option.dataset.available==='true'?'Verfügbar':'Ausverkauft';
  if(pickup)pickup.hidden=option.dataset.available!=='true';

 }
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  if(document.querySelector('#MobileMenu[open]'))return;
  const menu=e.target.closest?.('.nav-dropdown[open],.mobile-nav[open],.shop-filters[open]');
  if(menu){menu.open=false;menu.querySelector('summary').focus();}
  else document.querySelectorAll('.nav-dropdown[open],.mobile-nav[open]').forEach(el=>el.open=false);
 }
 if(e.key==='Enter'&&e.target?.matches?.('[data-cart-quantity]')){e.preventDefault();editQuantity(e.target,true);}
});
syncCart().catch(err=>{if(document.querySelector('[data-cart-page-content]')){document.querySelector('[data-cart-page-content]').textContent='Warenkorb konnte nicht geladen werden.';error(err.message);}});

// The header goes straight to Shopify. The footer also offers order and profile shortcuts.
const accountLink=document.querySelector('[data-account-menu]');
const accountSheet=document.getElementById('AccountSheet');
const plainAccountClick=event=>event.button===0&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey;
if(accountLink&&typeof accountSheet?.showModal==='function'){
 accountLink.addEventListener('click',event=>{
  if(!plainAccountClick(event))return;
  event.preventDefault();
  accountSheet.showModal();
 });
 accountSheet.addEventListener('click',event=>{
  if(event.target.closest('[data-account-close]'))accountSheet.close();
  if(event.target!==accountSheet)return;
  const box=accountSheet.getBoundingClientRect();
  if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)accountSheet.close();
 });
 accountSheet.addEventListener('close',()=>accountLink.focus({preventScroll:true}));
 window.addEventListener('pagehide',()=>{if(accountSheet.open)accountSheet.close();});
}

// Keep the native new-tab link on phones, on modified clicks and if a popup is blocked.
function openAccountWindow(event){
 if(event.defaultPrevented||!plainAccountClick(event))return;
 if(window.matchMedia('(min-width: 900px) and (pointer: fine)').matches){
  const width=Math.min(860,screen.availWidth-40);
  const height=Math.min(840,screen.availHeight-80);
  const left=Math.max(0,Math.round(window.screenX+(window.outerWidth-width)/2));
  const top=Math.max(0,Math.round(window.screenY+(window.outerHeight-height)/2));
  const popup=window.open('','_blank',`popup,width=${width},height=${height},left=${left},top=${top}`);
  if(popup){
   // Sever the opener before navigating. Copy only the link's destination and privacy policy.
   popup.opener=null;
   const link=popup.document.createElement('a');
   link.href=event.currentTarget.href;
   link.rel='noopener noreferrer';
   link.click();
   event.preventDefault();
  }
 }
 if(accountSheet?.open)accountSheet.close();
}
document.querySelectorAll('a[data-account-window]:not([data-account-menu])').forEach(link=>{
 link.addEventListener('click',openAccountWindow);
});

const notices=document.querySelector('.shop-notices');
if(notices){
 const messages=notices.querySelector('[data-notices]');
 const items=[...messages.children];
 const previous=notices.querySelector('[data-notice-prev]');
 const next=notices.querySelector('[data-notice-next]');
 const toggle=notices.querySelector('[data-notice-toggle]');
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 let index=0, timer, paused=motion.matches;
 function step(offset){
  items[index].hidden=true;
  index=(index+offset+items.length)%items.length;
  items[index].hidden=false;
 }
 function update(){
  clearInterval(timer);
  toggle.setAttribute('aria-label',paused?'Hinweise abspielen':'Hinweise pausieren');
  toggle.classList.toggle('is-paused',paused);
  messages.setAttribute('aria-live',paused?'polite':'off');
  if(!paused&&!document.hidden)timer=setInterval(()=>step(1),8000);
 }
 previous.hidden=next.hidden=toggle.hidden=false;
 previous.addEventListener('click',()=>{paused=true;update();step(-1);});
 next.addEventListener('click',()=>{paused=true;update();step(1);});
 toggle.addEventListener('click',()=>{paused=!paused;update();});
 document.addEventListener('visibilitychange',update);
 motion.addEventListener('change',()=>{if(motion.matches){paused=true;update();}});
 update();
}


function setupGuide(guide){
 const dialog=guide.querySelector('dialog');
 const body=dialog.querySelector('[data-body]');
 const answers=[];
 const options=[...guide.querySelectorAll('template[data-pick]')];
 const questions=()=>{
  const gift=answers[0]===1;
  return [
   ['Für wen suchst du etwas?','Für meine Küche','Zum Verschenken'],
   gift?['Was macht der Person Freude?','Feine Salatsaucen','Süsses zum Zmorge','Verschiedenes zum Probieren']:
    ['Was magst du besonders?','Fruchtig und süss-sauer','Kräftige Säure','Fruchtige Süsse'],
   gift?['Wie gross darf das Geschenk sein?','Ein kleines Mitbringsel','Etwas zum Teilen']:
    ['Wie oft möchtest du es geniessen?','Erst einmal probieren','Regelmässig']
  ];
 };
 function result(){
  const [gift,taste,large]=answers;
  const picks=gift?
   [['apfelbalsamico','balsamico-duo'],['birnel','birnel'],['balsamico-duo','thurgauer-choerbli']]:
   [['apfelbalsamico','apfelbalsamico'],['apfelessig','apfelessig'],['birnel','birnel']];
  const handle=picks[taste][large];
  const tips={
   apfelbalsamico:'Apfeldicksaft rundet die Säure des gereiften Essigs ab. Probiere ihn mit Baumnussöl auf Nüsslisalat.',
   apfelessig:'Für eine klare Säure im Dressing. Mit Senf und Rapsöl passt er besonders gut zu Kartoffelsalat.',
   birnel:'Für süsse Momente am Frühstückstisch. Ein Löffel Birnendicksaft verfeinert Naturjoghurt oder ein Butterbrot.',
   'birnen-balsamico':'Ein fruchtiger Akzent für Salate mit Birnenspalten und Baumnüssen.',
   'balsamico-duo':'Zwei Flaschen zum Vergleichen. Dazu passen frisches Brot und ein mildes Öl für eine kleine Degustation.',
   'thurgauer-choerbli':'Mehrere Thurgauer Spezialitäten laden zum gemeinsamen Probieren ein.',
   'thurgauer-apfelharass':'Eine Auswahl aus dem Thurgau zum Teilen und Entdecken.'
  };
  const alternatives={'apfelbalsamico':'birnen-balsamico','thurgauer-choerbli':'thurgauer-apfelharass','balsamico-duo':'apfelbalsamico'};
  const find=h=>options.filter(o=>o.dataset.pick===h).sort((a,b)=>a.dataset.volume-b.dataset.volume);
  let list=find(handle);
  const substitute=!list.length;
  if(substitute)list=find(alternatives[handle]);
  const chosen=list.at(large?-1:0);
  if(!chosen){
   body.innerHTML='<h2 id="bt-question" tabindex="-1">Zurzeit kein passender Treffer</h2><p>Versuche eine andere Auswahl oder entdecke unser ganzes Sortiment.</p><a href="/sortiment">Zum Sortiment →</a>';
   return;
  }
  body.replaceChildren(chosen.content.cloneNode(true));
  const size=list.length>1?(large?'Die grössere Variante ':'Die kleinere Variante ')+(gift?(large?'eignet sich zum Teilen. ':'passt als Mitbringsel. '):(large?'lohnt sich bei regelmässiger Verwendung. ':'eignet sich zum Kennenlernen. ')):'';
  body.querySelector('p').textContent=(substitute?'Als verfügbare Alternative empfehlen wir diese Auswahl. ':'')+size+tips[chosen.dataset.pick];
 }
 function draw(){
  const step=answers.length;
  guide.querySelector('[data-step]').textContent=step===3?'Unsere Empfehlung':'Frage '+(step+1)+' von 3';
  guide.querySelector('[data-back]').hidden=!step;
  guide.querySelector('[data-reset]').hidden=step<2;
  if(step===3)result();
  else{
   const [title,...choices]=questions()[step];
   body.innerHTML='<h2 tabindex="-1" id="bt-question"></h2>';
   body.firstChild.textContent=title;
   choices.forEach((label,i)=>{
    const button=document.createElement('button');
    button.type='button';
    button.textContent=label;
    button.onclick=()=>{answers.push(i);draw()};
    body.append(button);
   });
  }
  dialog.scrollTop=0;
  if(dialog.open)body.querySelector('h2').focus({preventScroll:true});
 }
 function start(){
  answers.length=0;draw();dialog.showModal();body.querySelector('h2').focus();
 }
 guide.querySelector('[data-back]').onclick=()=>{answers.pop();draw()};
 guide.querySelector('[data-reset]').onclick=()=>{answers.length=0;draw()};
 guide.querySelector('.bt-start').onclick=start;
 guide.hidden=false;
 if(location.hash==='#produktberater')start();
 window.addEventListener('hashchange',()=>{if(location.hash==='#produktberater'&&!dialog.open)start()});
}
document.querySelectorAll('.bt-guide').forEach(setupGuide);

const offerCarousel=document.querySelector('[data-offer-carousel]');
if(offerCarousel){
 const slides=[...offerCarousel.querySelectorAll('[data-offer-slide]')];
 const images=[...offerCarousel.querySelectorAll('[data-offer-image]')];
 const toggle=offerCarousel.querySelector('[data-offer-toggle]');
 const vinegarDialog=document.querySelector('[data-vinegar-dialog]');
 const mostDialog=document.createElement('dialog');
 mostDialog.className='most-size-dialog';
 mostDialog.setAttribute('aria-labelledby','MostSizeHeading');
 mostDialog.innerHTML='<div class="most-size-dialog-inner"><div class="most-size-dialog-image"><img data-most-product-image alt="" width="960" height="960"></div><div class="most-size-dialog-copy"><div class="most-size-dialog-header"><div><p class="most-size-kicker">Direkt aus dem Thurgau</p><h2 id="MostSizeHeading">Süssmost</h2></div><button class="most-size-dialog-close" type="button" data-most-close aria-label="Ansicht schliessen">×</button></div><p class="most-size-description" data-most-description></p><div class="most-size-options" role="group" aria-label="Gebindegrösse"></div><p class="most-size-price" data-most-price></p><div class="most-size-purchase-row"><input class="most-size-quantity" type="number" min="1" max="250" step="1" value="1" aria-label="Anzahl"><button class="most-size-add" type="button" data-most-add>In den Warenkorb</button></div><p class="most-size-error" data-most-error role="status" aria-live="polite"></p></div></div>';
 document.body.append(mostDialog);
 let mostCatalog=null,mostVariant=null,mostOpener=null;
 const detailGrid=vinegarDialog?.querySelector('.vinegar-detail-grid');
 const detailPhotos=[...detailGrid?.querySelectorAll('figure')||[]];
 const detailHeading=vinegarDialog?.querySelector('#VinegarDialogHeading');
 const detailTitle=detailHeading?.textContent;
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 let current=0,timer=null,paused=motion.matches,hovered=false;
 const stop=()=>{if(timer!==null){window.clearInterval(timer);timer=null;}};
 const start=()=>{
  stop();
  if(slides.length>1&&!paused&&!hovered&&!document.hidden&&!vinegarDialog?.open&&!mostDialog.open&&!document.activeElement?.matches?.(':focus-visible')){
   timer=window.setInterval(()=>show(current+1),6000);
  }
 };
 const formatMostPrice=value=>money(value);
 const paintMostVariant=variant=>{
  mostVariant=variant;
  const image=variant.image||mostCatalog.featuredImage;
  const picture=mostDialog.querySelector('[data-most-product-image]');
  picture.src=image?.url||'';picture.alt=image?.altText||`Süssmost ${variant.title}`;
  mostDialog.querySelector('#MostSizeHeading').textContent='Süssmost';
  mostDialog.querySelector('.most-size-kicker').textContent=`${variant.title} · Direkt aus dem Thurgau`;
  mostDialog.querySelector('[data-most-price]').textContent=formatMostPrice(variant.price);
  const add=mostDialog.querySelector('[data-most-add]');
  add.disabled=!variant.availableForSale;
  add.textContent=variant.availableForSale?'In den Warenkorb':'Derzeit nicht verfügbar';
  mostDialog.querySelector('[data-most-error]').textContent='';
  mostDialog.querySelectorAll('[data-most-option]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.mostOption===variant.title)));
 };
 const showMostProduct=async size=>{
  stop();
  mostOpener=offerCarousel.querySelector(`[data-most-size="${CSS.escape(size)}"]`);
  mostDialog.showModal();
  mostDialog.querySelector('#MostSizeHeading').textContent='Süssmost';
  mostDialog.querySelector('[data-most-description]').textContent='Gebinde und Preis werden geladen …';
  mostDialog.querySelector('[data-most-price]').textContent='';
  try{
   if(!mostCatalog){
    const result=await api('/api/catalog');
    mostCatalog=result.products.find(product=>product.handle==='sussmost');
    if(!mostCatalog)throw new Error('Süssmost ist momentan nicht verfügbar.');
    const options=mostDialog.querySelector('.most-size-options');
    options.innerHTML=mostCatalog.variants.map(variant=>`<button class="most-size-option" type="button" data-most-option="${escape(variant.title)}" aria-pressed="false" ${variant.availableForSale?'':'disabled'}>${escape(variant.title)}</button>`).join('');
    options.addEventListener('click',event=>{
     const button=event.target.closest('[data-most-option]');
     if(button){const variant=mostCatalog.variants.find(item=>item.title===button.dataset.mostOption);if(variant)paintMostVariant(variant);}
    });
    mostDialog.querySelector('[data-most-description]').textContent='Pasteurisierter Apfelsaft aus bis zu 33 verschiedenen Thurgauer Apfelsorten.';
   }
   const variant=mostCatalog.variants.find(item=>item.title===size)||mostCatalog.variants[0];
   paintMostVariant(variant);
  }catch(error){
   mostDialog.querySelector('#MostSizeHeading').textContent='Süssmost';
   mostDialog.querySelector('[data-most-description]').textContent='';
   mostDialog.querySelector('[data-most-error]').textContent=error.message||'Produktdaten konnten nicht geladen werden.';
  }
 };
 offerCarousel.querySelectorAll('[data-most-size]').forEach(button=>button.addEventListener('click',()=>showMostProduct(button.dataset.mostSize)));
 mostDialog.querySelector('[data-most-close]').addEventListener('click',()=>mostDialog.close());
 mostDialog.addEventListener('click',event=>{if(event.target===mostDialog)mostDialog.close();});
 mostDialog.addEventListener('close',()=>{start();mostOpener?.focus({preventScroll:true});});
 mostDialog.querySelector('[data-most-add]').addEventListener('click',async event=>{
  if(busy||!mostVariant?.availableForSale)return;
  const quantity=Number(mostDialog.querySelector('.most-size-quantity').value);
  const quantityInput=mostDialog.querySelector('.most-size-quantity');
  const errorNode=mostDialog.querySelector('[data-most-error]');
  if(!Number.isInteger(quantity)||quantity<1||quantity>250){quantityInput.reportValidity();return;}
  clearErrors();errorNode.textContent='';setBusy(true);
  event.currentTarget.disabled=true;event.currentTarget.textContent='Wird hinzugefügt …';
  try{
   await addToCart([{merchandiseId:mostVariant.id,quantity}]);
   mostDialog.close();
  }catch(error){
   await syncCart().catch(()=>{});
   errorNode.textContent=error.message;
  }finally{
   setBusy(false);
   const add=mostDialog.querySelector('[data-most-add]');
   if(mostDialog.open){add.disabled=!mostVariant?.availableForSale;add.textContent=mostVariant?.availableForSale?'In den Warenkorb':'Derzeit nicht verfügbar';}
  }
 });
 const loadOfferImage=index=>{
  const frame=images[index];
  if(!frame)return;
  const deferred=frame.matches('img')?[frame]:[...(frame.querySelectorAll?.('img[data-src]')||[])];
  deferred.forEach(image=>{
   if(image.dataset.src&&!image.hasAttribute('src')){
    image.loading='eager';
    image.src=image.dataset.src;
    image.removeAttribute('data-src');
   }
  });
 };
 const show=index=>{
  current=(index+slides.length)%slides.length;
  loadOfferImage(current);
  loadOfferImage((current+1)%slides.length);
  slides.forEach((slide,i)=>{
   const active=i===current;
   slide.classList.toggle('is-active',active);
   slide.setAttribute('aria-hidden',String(!active));
   slide.inert=!active;
   images[i]?.classList.toggle('is-active',active);
   images[i]?.setAttribute('aria-hidden',String(!active));
   if(images[i])images[i].inert=!active;
  });
 };
 const updateToggle=()=>{
  toggle.innerHTML=paused?'<svg class="offer-playback-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="m8 4 12 8-12 8z"/></svg>':'<svg class="offer-playback-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>';
  toggle.setAttribute('aria-label',paused?'Automatischen Wechsel abspielen':'Automatischen Wechsel pausieren');
  toggle.setAttribute('aria-pressed',String(paused));
 };
 offerCarousel.querySelector('[data-offer-prev]').addEventListener('click',()=>{show(current-1);start();});
 offerCarousel.querySelector('[data-offer-next]').addEventListener('click',()=>{show(current+1);start();});
 toggle.addEventListener('click',()=>{paused=!paused;updateToggle();start();});
 if(window.matchMedia('(hover: hover)').matches){
  offerCarousel.addEventListener('mouseenter',()=>{hovered=true;stop();});
  offerCarousel.addEventListener('mouseleave',()=>{hovered=false;start();});
 }
 offerCarousel.addEventListener('focusin',event=>{if(event.target.matches?.(':focus-visible'))stop();});
 offerCarousel.addEventListener('focusout',event=>{if(!offerCarousel.contains(event.relatedTarget))window.setTimeout(start,0);});
 document.addEventListener('visibilitychange',start);
 motion.addEventListener('change',event=>{if(event.matches){paused=true;updateToggle();}start();});

 const openVinegar=selection=>{
  if(!vinegarDialog)return;
  const selected=Number.isInteger(selection)&&selection>=0&&selection<detailPhotos.length?selection:null;
  detailPhotos.forEach((photo,index)=>{photo.hidden=selected!==null&&index!==selected;});
  detailGrid?.classList.toggle('is-single',selected!==null);
  if(detailHeading)detailHeading.textContent=selected===null?detailTitle:detailPhotos[selected].querySelector('figcaption').textContent+' – Originaletikett';
  stop();vinegarDialog.showModal();
 };
 offerCarousel.querySelector('[data-vinegar-open]')?.addEventListener('click',openVinegar);
 vinegarDialog?.querySelector('[data-vinegar-close]')?.addEventListener('click',()=>vinegarDialog.close());
 vinegarDialog?.addEventListener('close',()=>start());
 offerCarousel.querySelector('[data-offer-controls]').hidden=false;
 show(3);updateToggle();start();
}


function showGalleryPhoto(gallery,thumb){
 const image=gallery.querySelector('.detail-main-image');
 const small=thumb.querySelector('img');
 const source=new URL(thumb.dataset.galleryImage,document.baseURI);
 source.searchParams.set('width',1200);
 image.src=source.href;
 if(small.srcset) image.srcset=small.srcset; else image.removeAttribute('srcset');
 image.alt=thumb.dataset.galleryAlt;
 const full=gallery.querySelector('[data-gallery-full]');
 full.href=thumb.dataset.galleryImage;
 full.setAttribute('aria-label',thumb.dataset.galleryLabel+' gross öffnen');
 gallery.querySelector('[data-gallery-caption]').textContent=thumb.dataset.galleryLabel;
 const note=gallery.querySelector('[data-gallery-note]');
 const selected=gallery.dataset.selectedSize, shown=thumb.dataset.gallerySize;
 const hasMatchingPhoto=[...gallery.querySelectorAll('[data-gallery-image]')].some(item=>item.dataset.gallerySize===selected);
 note.textContent=selected&&selected!==shown?(hasMatchingPhoto?`Ausgewählt: ${selected}. Abgebildet: ${shown||thumb.dataset.galleryLabel}.`:`Kein Foto für ${selected}. Abgebildet: ${shown||thumb.dataset.galleryLabel}.`):'';
 note.hidden=!note.textContent;
 gallery.querySelectorAll('[data-gallery-image]').forEach(item=>{if(item===thumb)item.setAttribute('aria-current','true');else item.removeAttribute('aria-current');});
}
document.addEventListener('click',event=>{
 const thumb=event.target.closest('[data-gallery-image]');if(!thumb)return;
 if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
 event.preventDefault();
 const gallery=thumb.closest('[data-product-gallery]');
 const select=gallery.closest('.product-detail')?.querySelector('[data-variant-select]');
 const size=thumb.dataset.gallerySize;
 if(select&&size&&select.selectedOptions[0]?.dataset.gallerySize!==size){
  const options=[...select.options].filter(option=>option.dataset.gallerySize===size);
  if(options.length===1&&!options[0].disabled&&options[0].dataset.available==='true'){
   select.value=options[0].value;
   select.dispatchEvent(new CustomEvent('change',{bubbles:true,detail:{galleryThumb:thumb}}));
   return;
  }
 }
 showGalleryPhoto(gallery,thumb);
});
