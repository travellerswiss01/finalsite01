import {galleryPictures,photoSize,variantTitle} from './gallery.js';
import {hasPrice,pricePending,isPurchasable} from './pricing.js';
export const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function money(value){return `CHF ${Number(value.amount).toLocaleString('de-CH',{minimumFractionDigits:2,maximumFractionDigits:2})}`;}
export function icon(name){const paths={cart:'<path d="M2 3h3l3 13h11l3-10H6"/><circle cx="9" cy="21" r="1"/><circle cx="19" cy="21" r="1"/>',search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 7 7"/>',gift:'<path d="M3 10h18v4H3zM5 14v8h14v-8M12 10v12"/><path d="M12 10C0 10 5-2 12 10c7-12 12 0 0 0Z"/>',mail:'<rect x="2" y="4" width="20" height="16" rx="1"/><path d="m2 5 10 8 10-8"/>',leaf:'<path d="M4 20C-2 6 10 3 22 2c0 14-7 22-18 18ZM4 20 18 6"/>',close:'<path d="m5 5 14 14M19 5 5 19"/>',arrow:'<path d="M3 12h18m-7-7 7 7-7 7"/>',chevron:'<path d="m5 9 7 7 7-7"/>'};return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths[name]||''}</svg>`;}
export function image(img, {className='',loading='lazy',width=900,sizes='(min-width: 1100px) 23vw, (min-width: 600px) 45vw, 90vw',title=''}={}) {
 if(!img)return '<div class="missing-image">Produktbild folgt</div>';
 const url=new URL(img.url);if(url.protocol!=='https:')return '<div class="missing-image">Produktbild folgt</div>';
 const source=w=>{const next=new URL(url);next.searchParams.set('width',w);return escape(next.href);};
 const suppliedAlt=typeof img.altText==='string'?img.altText.trim():'';
 const descriptiveAlt=/^(?:rn[-_])?image[-_]?picker[-_]?lib[-_]?temp/i.test(suppliedAlt)?title:(suppliedAlt||title);
 return `<img src="${source(width)}" srcset="${[320,600,900,1200].map(w=>`${source(w)} ${w}w`).join(', ')}" sizes="${escape(sizes)}" width="${Number(img.width)||900}" height="${Number(img.height)||900}" loading="${loading}" decoding="async" class="${escape(className)}" alt="${escape(descriptiveAlt)}">`;
}
export const productUrl=p=>`/produkte/${encodeURIComponent(p.handle)}`;
export function lowestPrice(p){const variants=p.variants.filter(hasPrice);return (variants.length?variants:p.variants).reduce((a,v)=>Number(v.price.amount)<Number(a.price.amount)?v:a,(variants.length?variants:p.variants)[0]).price;}
export const variantPrice=v=>hasPrice(v)?money(v.price):'Preis folgt';
export const productPrice=p=>pricePending(p)?'Preis folgt':`${p.variants.length>1?'Ab ':''}${money(lowestPrice(p))}`;
export function variantPhoto(product,variant,pictures){
 const size=photoSize(product,variant);
 const matching=size?pictures.filter(img=>img.size===size):[];
 const linked=pictures.find(img=>img.url===variant?.image?.url);
 return matching.find(img=>img.label.endsWith('Vorderseite'))||matching[0]||linked||pictures[0];
}
export function cardPhoto(product,variant,pictures=galleryPictures(product)){
 const size=photoSize(product,variant);
 const img=variantPhoto(product,variant,pictures);
 const note=size&&img?.size&&img.size!==size?`Abgebildet: ${img.size}.`:img?.size||'';
 return {img,note};
}
export function cartProductImage(product,variant){
 const {img,note}=cardPhoto(product,variant);
 if(!img)return null;
 const url=new URL(img.url);
 url.searchParams.set('width','220');
 return {url:url.href,altText:img.altText,note:note.startsWith('Abgebildet:')?note:''};
}
export function buyForm(product,{detail=false,idSuffix='',buttonText='In den Warenkorb',buttonAriaLabel='',preferredVariant}={}) {
 if(pricePending(product))return '<p class="checkout-note">Der Preis wird noch ergänzt.</p><a class="button" href="/kontakt">Produkt anfragen</a>';
 const selected=product.variants.find(v=>v.id===preferredVariant?.id)||product.variants.find(isPurchasable)||product.variants[0];
 const variants=product.variants.length>1;
 const pictures=galleryPictures(product);
 return `<form class="product-form" data-product="${escape(product.id)}" action="${cartAction}" method="get">
 ${variants?`<label class="variant-label" for="Variant-${escape(product.handle)}${detail?'-detail':''}${escape(idSuffix)}">Gebinde / Variante</label><select name="id" id="Variant-${escape(product.handle)}${detail?'-detail':''}${escape(idSuffix)}" data-variant-select>${variantOptions(product,selected,pictures)}</select>`:`<input name="id" type="hidden" value="${escape(selected.id.split('/').pop())}">`}
 ${detail?'<label for="ProductQuantity">Menge</label><input id="ProductQuantity" name="quantity" type="number" value="1" min="1" max="250" step="1" required>':'<input type="hidden" name="quantity" value="1">'}
 <input type="hidden" name="return_to" value="/cart"><button class="button" type="submit" data-purchase-label="${escape(buttonText)}"${buttonAriaLabel?` aria-label="${escape(buttonAriaLabel)}"`:''} ${product.availableForSale&&isPurchasable(selected)?'':'disabled'}>${icon('cart')}${selected.availableForSale?escape(buttonText):'Ausverkauft'}</button><p class="form-error" role="alert" hidden></p></form>`;
}

export const cartAction='https://biottoslaedeli.myshopify.com/cart/add';
export function variantOptions(product,selected,pictures){
 return product.variants.map(v=>{const {img,note}=cardPhoto(product,v,pictures);return `<option value="${escape(v.id.split('/').pop())}" data-title="${escape(variantTitle(product,v))}" data-gallery-size="${escape(photoSize(product,v))}" data-available="${product.availableForSale!==false&&isPurchasable(v)}" data-price-pending="${!hasPrice(v)}" data-alt="${escape(img?.altText||`${product.title} · ${variantTitle(product,v)}`)}" data-price="${escape(variantPrice(v))}" data-image="${escape(img?.url||'')}" data-image-note="${escape(note)}" ${v===selected?'selected':''} ${hasPrice(v)&&!v.availableForSale?'disabled':''}>${escape(variantTitle(product,v))} · ${variantPrice(v)}${hasPrice(v)&&!v.availableForSale?' · Ausverkauft':''}</option>`;}).join('');
}
