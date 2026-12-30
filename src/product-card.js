import {isAcademyCourse,availableCourse,bookingPath} from './academy/booking.js';
import {escape,image,productUrl,variantPrice,cardPhoto,variantOptions,icon,cartAction} from './catalog-ui.js';
import {isPurchasable,pricePending,hasPrice} from './pricing.js';
import {variantTitle,galleryPictures} from './gallery.js';

const bag = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7.5h14L20.2 21H3.8L5 7.5Z M8.5 10V6.5A3.5 3.5 0 0 1 15.5 6.5V10"/></svg>';
const expand = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-6.5 6.5M10 20H4v-6m0 6 6.5-6.5"/></svg>';
export function hostedBasketOrder(product,label){
 const variant=product?.variants?.find(isPurchasable);
 const id=variant?.id?.match(/^gid:\/\/shopify\/ProductVariant\/([0-9]{1,20})$/)?.[1];
 return id?`<a class="pc-buy" data-cart-add="${id}" href="${cartAction}?id=${id}&amp;quantity=1&amp;return_to=%2Fcart">${bag}${escape(label)}</a>`:'<span class="bt-gift-pending">Noch nicht online bestellbar</span>';
}

const numericId=v=>v.id.split('/').pop();
const cleanTitle=(p,v)=>variantTitle(p,v).replace(/^default(?: title)?$/i,'');
const smallSizes='(max-width: 620px) 62vw, (max-width: 1100px) 44vw, 460px';

export function linkedVariant(product,variant){
 const id=numericId(variant);
 return productUrl(product)+(/^\d+$/.test(id)?'?variant='+id:'');
}
function pack(p,v,id,pictures){
 const size=escape(cleanTitle(p,v));
 if(p.variants.length===1)return `<span class="pc-size">${size}</span><input name="id" type="hidden" value="${escape(numericId(v))}">`;
 return `<label class="pc-size pc-picker" for="${id}">
  <span data-pack>${size||'Variante'}</span>${icon('chevron')}
  <select name="id" id="${id}" aria-label="Gebinde für ${escape(p.title)}" data-variant-select>${variantOptions(p,v,pictures)}</select>
 </label>`;
}

// The gift configurator owns one enclosing form and submits all chosen lines together.
function giftControls(p,v,handle,pictures){
 const enabled=p.availableForSale&&p.variants.some(isPurchasable);
 const option=item=>{
  const {img,note}=cardPhoto(p,item,pictures);
  return `value="${escape(item.id)}" data-price="${escape(item.price.amount)}" data-currency="${escape(item.price.currencyCode)}" data-image="${escape(img?.url)}" data-alt="${escape(img?.altText||p.title)}" data-title="${escape(cleanTitle(p,item))}" data-image-note="${escape(note)}"`;
 };
 const control=p.variants.length>1?
  `<label for="GiftVariant-${handle}">Variante</label><select id="GiftVariant-${handle}" data-gift-variant disabled>${p.variants.map(x=>`<option ${option(x)} ${x===v?'selected':''} ${isPurchasable(x)?'':'disabled'}>${escape(cleanTitle(p,x))} · ${variantPrice(x)}${hasPrice(x)&&!x.availableForSale?' · Ausverkauft':''}</option>`).join('')}</select>`:
  `<input type="hidden" data-gift-variant ${option(v)} disabled>`;
 return `<span class="pc-size" data-pack>${escape(cleanTitle(p,v))}</span>
 <div class="pc-choice"><input id="GiftSelect-${handle}" type="checkbox" data-gift-select ${enabled?'':'disabled'}><label for="GiftSelect-${handle}"><span aria-hidden="true"></span>${enabled?'Zum Geschenk hinzufügen':'Ausverkauft'}<span class="sr-only"> · ${escape(p.title)}</span></label></div>
 <div class="gift-builder-selection">${control}<label for="GiftQuantity-${handle}">Menge</label><input id="GiftQuantity-${handle}" type="number" min="1" max="250" step="1" value="1" data-gift-quantity disabled><a data-pc-link class="gift-item-details-link" href="${linkedVariant(p,v)}">Produktdetails</a></div>`;
}

// Only pass markup from trusted server renderers in details. Editorial text goes into copy.
export function productCard(p,{context='catalog',anchor='',heading=2,copy='',details='',preferred,gift=false,hosted='',labelled=false,compact=false}={}){
 if(!p?.variants?.length)return '';
 if(isAcademyCourse(p)){
  if(context!=='academy-checkout')return `<p><a class="text-link" href="/essigakademie#onlinekurs">Onlinekurs · ${escape(p.title)}</a></p>`;
  if(!availableCourse([p]))return '';
  const [course]=p.variants;
  return `<form class="ac-book" method="post" action="${bookingPath}">
   <input type="hidden" name="variant" value="${escape(course.id)}">
   <input type="hidden" name="price" value="${Number(course.price.amount).toFixed(2)}">
   <div class="ac-amount"><strong>${variantPrice(course)}</strong><span>Einmalig · Kein Abo</span></div>
   <button class="pc-buy" type="submit" aria-describedby="ac-delivery">Kurs buchen und zur Kasse</button>
  </form>`;
 }
 const v=p.variants.find(x=>x.id===preferred)||p.variants.find(isPurchasable)||p.variants.find(hasPrice)||p.variants[0];
 const handle=escape(p.handle),title=escape(p.title),nameTag=heading===3?'h3':'h2';
 const id='Variant-'+handle+'-'+escape(context);
 const href=linkedVariant(p,v),pictures=galleryPictures(p);
 const {img,note}=cardPhoto(p,v,pictures);
 const picture=img?image(img,{title:p.title,width:600,sizes:smallSizes}):'';
 const enabled=p.availableForSale&&isPurchasable(v);
 const pending=pricePending(p);
 const titleLink=labelled?`class="vinegar-bottle-trigger bt-vinegar-purchase" data-vinegar-bottle href="${href}" aria-label="${title} ansehen und kaufen" data-pc-link`:`data-pc-link href="${href}"`;
 const description=copy?`<p class="pc-copy">${escape(copy)}</p>`:'';
 const media=picture?`<div class="pc-media">
  <a class="pc-photo" href="${escape(img?.url||href)}" data-photo aria-label="${title} · Foto vergrössern" aria-haspopup="dialog">${picture}<span>${expand}</span></a></div>`:'';
 const warning=note.startsWith('Abgebildet:')?note:'';
 const fold=compact&&picture&&!pending&&!gift;
 const from=fold&&enabled&&p.variants.some(x=>isPurchasable(x)&&Number(x.price.amount)>Number(v.price.amount))&&
  !p.variants.some(x=>isPurchasable(x)&&Number(x.price.amount)<Number(v.price.amount));
 const info=`<${nameTag} class="pc-title"><a ${titleLink}>${title}</a></${nameTag}>
  <span class="pc-price" ${gift?'data-gift-price':'data-price'} aria-live="polite">${from?'<span class="pc-from">ab </span>':''}${variantPrice(v)}</span>
  <small data-card-image-note ${warning?'':'hidden'}>${escape(warning)}</small>`;
 let controls;
 if(gift)controls=`<div class="pc-info">${info}${giftControls(p,v,handle,pictures)}</div>`;
 else if(pending)controls=`<div class="pc-info">${info}<a class="pc-buy" href="/kontakt">Produkt anfragen</a></div>`;
 else if(hosted&&enabled&&p.variants.length===1)controls=`<div class="pc-info">${info}<span class="pc-size">${escape(cleanTitle(p,v))}</span>${hosted}</div>`;
 else controls=`<form class="product-form" data-product="${escape(p.id)}" action="${cartAction}" method="get">
  ${info}
  ${fold?`<details class="pc-options"><summary aria-label="Grösse und Warenkorb für ${title}"><span aria-hidden="true"></span></summary>`:''}
  ${pack(p,v,id,pictures)}
  <input type="hidden" name="quantity" value="1"><input type="hidden" name="return_to" value="/cart">
  <button class="pc-buy" type="submit" data-purchase-label="In den Warenkorb" ${enabled?'':'disabled'}>${bag}<span data-buy-text>${enabled?'In den Warenkorb':'Ausverkauft'}</span><span class="sr-only"> · ${title}</span></button>
  <p class="form-error" role="alert" hidden></p>${fold?'</details>':''}</form>`;
 const giftAttrs=gift?` data-gift-item data-gift-available="${Boolean(p.availableForSale&&p.variants.some(isPurchasable))}" data-gift-search="${escape((p.title+' '+p.productType).toLocaleLowerCase('de'))}"`:'';
 return `<article class="product-card" data-card="${handle}" data-layout="${escape(context)}" ${anchor?`id="${escape(anchor)}" tabindex="-1"`:''}${giftAttrs}>
  ${media}${controls}${description}${details}
 </article>`;
}
