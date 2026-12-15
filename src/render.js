import {PRESS_PATH, VINEGAR_GUIDES, pressReports} from './discovery-pages.js';
import {galleryPictures,photoSize,variantTitle} from './gallery.js';
import {blogTeaser,BLOG_PATH,articles,articleUrl} from './blog.js';
import {hasPrice,pricePending,isPurchasable} from './pricing.js';
import {discovery} from './discovery.js';
export const BRAND='Biottos Lädeli';
const freeShippingBanner='Gratisversand in der Schweiz ab CHF 150';
const shippingDetails='Schweizer Versand CHF 12.90, kostenlos ab CHF 150 Warenwert. Kostenlose Abholung in Guntershausen.';
export const EMAIL='biottoslaedeli@gmail.com';
export const PHONE='+41523653658';
export const PHONE_DISPLAY='052 365 36 58';
export const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const json=value=>JSON.stringify(value).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026');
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
const subtitles={'chli-fii':'3 Fläschchen à 250 ml','fein-guet':'5 Spezialitäten','gross-guet':'7 Spezialitäten'};
const vinegarLineupItems=[
 ['Apfelessig · 100 ml','https://cdn.shopify.com/s/files/1/0967/9559/0922/files/rn-image_picker_lib_temp_ff2a8155-abdd-460b-845d-4b608fc97d57.png?v=1791927478','apfelessig'],
 ['Apfelbalsamico · 100 ml','https://cdn.shopify.com/s/files/1/0967/9559/0922/files/1000007749.png?v=1792606864','apfelbalsamico'],
 ['Birnen-Balsamico · 100 ml','https://cdn.shopify.com/s/files/1/0967/9559/0922/files/1000007619.png?v=1792507104','birnen-balsamico']
];
function vinegarTiles(products,{detail=false}={}){
 const catalog=new Map(products.map(product=>[product.handle,product]));
 return vinegarLineupItems.map(([label,source,handle])=>{
  const product=catalog.get(handle);
  const [name,volume]=label.split(" · ");
  const id=product?.variants?.find(v=>/^100\s*ml$/i.test(v.title.trim()))?.id?.match(/\/([0-9]+)$/)?.[1];
  const href=product?(productUrl(product)+(id?'?variant='+id:'')):`/sortiment?kategorie=${encodeURIComponent('Essig & Balsamico')}`;
  return `<figure class="vinegar-lineup-item bt-vinegar-tile"><a class="vinegar-bottle-trigger bt-vinegar-purchase"${detail?'':' data-vinegar-bottle'} href="${escape(href)}" aria-label="${escape(label)} ${product?'ansehen und kaufen':'im Sortiment ansehen'}"><span class="bt-vinegar-stage"><img src="${escape(source)}" width="1254" height="1254" alt="" loading="lazy" decoding="async"></span><span class="bt-vinegar-name"><span class="bt-vinegar-product-name">${escape(name)}</span><span class="bt-vinegar-volume">${escape(volume)}</span></span></a>${detail?'':compactVariantLinks(product)}</figure>`;
 }).join('');
}
function compactVariantLinks(p){
 const candidates=(p?.variants||[]).filter(isPurchasable);
 if(candidates.length<2)return '';
 return `<ul class="bt-vinegar-sizes" aria-label="${escape(p.title)}: Gebinde">${candidates.map(v=>{const id=v.id.match(/\/(\d+)$/)?.[1];return id?`<li><a href="${productUrl(p)}?variant=${id}#bestellen">${escape(variantTitle(p,v))}</a></li>`:''}).join('')}</ul>`;
}
function vinegarLineup(products){
 return `<div class="vinegar-lineup" aria-label="Drei Essig- und Balsamicosorten">${vinegarTiles(products)}</div>`;
}
function variantPhoto(product,variant,pictures){
 const size=photoSize(product,variant);
 const matching=size?pictures.filter(img=>img.size===size):[];
 const linked=pictures.find(img=>img.url===variant?.image?.url);
 return matching.find(img=>img.label.endsWith('Vorderseite'))||matching[0]||linked||pictures[0];
}
function cardPhoto(product,variant,pictures=galleryPictures(product)){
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
 const selected=preferredVariant||product.variants.find(isPurchasable)||product.variants[0];
 const variants=product.variants.length>1;
 const pictures=galleryPictures(product);
 return `<form class="product-form" data-product="${escape(product.id)}" action="https://biottoslaedeli.myshopify.com/cart/add" method="get">
 ${variants?`<label class="variant-label" for="Variant-${escape(product.handle)}${detail?'-detail':''}${escape(idSuffix)}">Gebinde / Variante</label><select name="id" id="Variant-${escape(product.handle)}${detail?'-detail':''}${escape(idSuffix)}" data-variant-select>${product.variants.map(v=>{const {img,note}=cardPhoto(product,v,pictures);return `<option value="${escape(v.id.split('/').pop())}" data-title="${escape(variantTitle(product,v))}" data-gallery-size="${escape(photoSize(product,v))}" data-available="${isPurchasable(v)}" data-price-pending="${!hasPrice(v)}" data-alt="${escape(img?.altText||`${product.title} · ${variantTitle(product,v)}`)}" data-price="${escape(variantPrice(v))}" data-image="${escape(img?.url||'')}" data-image-note="${escape(note)}" ${v.id===selected.id?'selected':''} ${hasPrice(v)&&!v.availableForSale?'disabled':''}>${escape(variantTitle(product,v))} · ${variantPrice(v)}${hasPrice(v)&&!v.availableForSale?' · Ausverkauft':''}</option>`;}).join('')}</select>`:`<input name="id" type="hidden" value="${escape(selected.id.split('/').pop())}">`}
 ${detail?'<label for="ProductQuantity">Menge</label><input id="ProductQuantity" name="quantity" type="number" value="1" min="1" max="250" step="1" required>':'<input type="hidden" name="quantity" value="1">'}
 <input type="hidden" name="return_to" value="/cart"><button class="button" type="submit" data-purchase-label="${escape(buttonText)}"${buttonAriaLabel?` aria-label="${escape(buttonAriaLabel)}"`:''} ${product.availableForSale&&isPurchasable(selected)?'':'disabled'}>${icon('cart')}${selected.availableForSale?escape(buttonText):'Ausverkauft'}</button><p class="form-error" role="alert" hidden></p></form>`;
}
export function articlePurchase(items=[],products=[]) {
 if(!items.length)return '';
 const cards=items.map(item=>{
  const catalogProduct=products.find(p=>p.handle===item.handle);
  const sizeKey=value=>String(value||'').replace(/\s+/g,'').toLowerCase();
  const exactVariants=item.size?catalogProduct?.variants?.filter(v=>sizeKey(v.title)===sizeKey(item.size)):null;
  const product=item.size?(exactVariants?.length?{...catalogProduct,availableForSale:exactVariants.some(v=>v.availableForSale),variants:exactVariants}:null):catalogProduct;
  const href=productUrl(item);
  const title=escape((product?.title||item.title)+(item.size?' · '+item.size:''));
  const fallback=`<a class="button" href="${escape(href)}">${title} ansehen</a>`;
  const selected=product?.variants?.find(isPurchasable);
  const cover=item.image||selected?.image||product?.featuredImage;
  const thumb=cover?`<div class="product-image journal-buy-photo">${image(cover,{title:item.title,width:600,sizes:'(max-width: 480px) 125px, 160px'})}</div>`:'';
  return `<div id="journal-buy-${escape(item.handle)}" tabindex="-1" class="product-card journal-buy-item${cover?' journal-buy-item--with-photo':''}">${thumb}<div class="journal-buy-copy"><h3><a href="${escape(href)}">${title}</a></h3>${product?.variants?.length?`<div class="price" data-price>${productPrice(product)}</div>${buyForm(product,{idSuffix:'-journal'})}<noscript><p>${fallback}</p></noscript>`:fallback}</div></div>`;
 }).join('');
 return `<section class="journal-buy" aria-labelledby="JournalBuy"><h2 id="JournalBuy">Direkt aus dem Lädeli bestellen</h2><div class="journal-buy-grid">${cards}</div></section>`;
}
export function card(product,{featured=false}={}) {const {img,note}=cardPhoto(product,product.variants.find(isPurchasable)||product.variants[0]);return `<article class="product-card" data-card="${escape(product.handle)}"><a class="product-image ${featured?'':'catalog-image'}" href="${productUrl(product)}">${image(img,{title:product.title})}</a><div class="card-body"><h2><a href="${productUrl(product)}">${escape(product.title)}</a></h2>${featured&&subtitles[product.handle]?`<p>${subtitles[product.handle]}</p>`:''}<p class="price" data-price>${productPrice(product)}</p><p class="product-gallery-note" data-card-image-note ${note?'':'hidden'}>${escape(note)}</p>${giftDetails(product)}${buyForm(product)}</div></article>`;}
function nav(path){return `<ul class="nav-list"><li><a href="/" ${path==='/'?'aria-current="page"':''}>Startseite</a></li><li><details class="nav-dropdown" ${path==='/saisonales'?'open':''}><summary>Sortiment ${icon('chevron')}</summary><ul class="dropdown"><li><a href="/sortiment" ${path==='/sortiment'?'aria-current="page"':''}>Alle Produkte</a></li><li><a href="/saisonales" ${path==='/saisonales'?'aria-current="page"':''}>Saisonales</a></li><li><a href="/sortiment?kategorie=${encodeURIComponent('Säfte')}">Säfte</a></li><li><a href="/sortiment?kategorie=${encodeURIComponent('Essig & Balsamico')}">Essig & Balsamico</a></li><li><a href="/sortiment?kategorie=${encodeURIComponent('Spezialitäten')}">Spezialitäten</a></li><li><a href="/sortiment?kategorie=${encodeURIComponent('Dörrfrüchte')}">Dörrfrüchte</a></li><li><a href="/sortiment?kategorie=${encodeURIComponent('Backwaren')}">Backwaren</a></li></ul></details></li><li><a class="academy-nav-link" href="/essigakademie" ${path==='/essigakademie'?'aria-current="page"':path.startsWith('/essigakademie/')?'aria-current="location"':''}>Essigakademie</a></li><li><a href="/kochservice" ${path==='/kochservice'?'aria-current="page"':''}>Kochservice</a></li><li><a href="/garten" ${path==='/garten'?'aria-current="page"':''}>Garten</a></li><li><a href="/geschenkkoerbe" ${path==='/geschenkkoerbe'?'aria-current="page"':''}>Geschenkkörbe</a></li><li><a href="${BLOG_PATH}" ${path.startsWith(BLOG_PATH)?'aria-current="page"':''}>Aus dem Lädeli</a></li><li><a href="/ueber-uns" ${path==='/ueber-uns'?'aria-current="page"':''}>Über uns</a></li><li><a href="/kontakt" ${path==='/kontakt'?'aria-current="page"':''}>Kontakt</a></li></ul>`;}
const pickupFaq=[
 {question:'Wo befindet sich Biottos Lädeli?',answer:'An der Hauptstrasse 90 in Maischhausen (Gemeinde Aadorf), Postort 8357 Guntershausen im Thurgau.'},
 {question:'Wann ist die Abholung möglich?',answer:'Montag bis Samstag von 08:00 bis 21:00 Uhr. Sonntag geschlossen.'},
 {question:'Wie funktioniert die Abholung?',answer:'Bestell online. Sobald deine Bestellung bereit ist, kannst du sie in Guntershausen abholen.'},
 {question:'Sind individuelle Geschenke für Firmen möglich?',answer:'Ja. Für Firmengeschenke und persönliche Geschenkharasse kannst du uns über die Kontaktseite eine Anfrage senden.'}
];
const policyNames={privacyPolicy:['datenschutz','Datenschutz'],refundPolicy:['rueckgabe','Rückgabe'],termsOfService:['agb','AGB'],shippingPolicy:['versand','Versand und Abholung']};
function productStructuredData(product,canonical,origin){
 const details={
  '@context':'https://schema.org',
  name:product.title,
  description:product.description,
  url:canonical,
 };
 if(['apfelessig','apfelbalsamico'].includes(product.handle)){
  details.manufacturer={'@type':'Organization','@id':origin+'/#organization',name:BRAND};
 }
 const priced=product.variants.filter(hasPrice);
 const offers=priced.map(variant=>({
  '@type':'Offer',
  price:variant.price.amount,
  priceCurrency:variant.price.currencyCode,
  availability:'https://schema.org/'+(variant.availableForSale?'InStock':'OutOfStock'),
  url:canonical+'?variant='+encodeURIComponent(variant.id.split('/').pop()),
 }));
 const groupId=product.id?.match(/^gid:\/\/shopify\/Product\/(\d+)$/)?.[1];
 if(groupId&&priced.length>1){
  const description=product.description?.trim();
  const pictures=galleryPictures(product);
  const variants=priced.map((variant,index)=>{
   const size=photoSize(product,variant);
   const picture=variantPhoto(product,variant,pictures);
   if(!size||size!==variantTitle(product,variant)||picture?.size!==size)return null;
   const offer=offers[index];
   return {
    '@type':'Product',
    '@id':offer.url+'#product',
    name:product.title+' · '+size,
    description:description?`Gebinde: ${size}. ${description}`:undefined,
    size,
    image:picture.url,
    url:offer.url,
    offers:offer,
   };
  });
  if(variants.every(Boolean)&&new Set(variants.map(variant=>variant.size)).size===variants.length&&
   new Set(variants.map(variant=>variant['@id'])).size===variants.length){
   return {
    ...details,
    '@type':'ProductGroup',
    '@id':canonical+'#product-group',
    brand:product.vendor?.trim()===BRAND?{'@type':'Brand',name:BRAND}:undefined,
    productGroupID:groupId,
    variesBy:['https://schema.org/size'],
    hasVariant:variants,
   };
  }
 }
 return {
  ...details,
  '@type':'Product',
  image:[...new Set([product.featuredImage?.url,...product.images.map(image=>image.url)].filter(Boolean))],
  offers,
 };
}
export function shell(content,{path='/',title='Geschenke aus dem Thurgau',description='Regionale Spezialitäten und Geschenkharassen aus dem Thurgau bei Biottos Lädeli entdecken. Abholung in Guntershausen.',origin='http://localhost:3000',product,article,shop,status=200,noindex=false,language='de-CH',alternates}={}) {
 origin=new URL(origin).origin;
 const canonical=origin+(product?productUrl(product):path);
 const academy=path==='/essigakademie'||path.startsWith('/essigakademie/');
 const academyAssets=academy?[
  '<link rel="stylesheet" href="/assets/academy.css?v=1">',
  ...(path==='/essigakademie/weltkarte'?['<link rel="stylesheet" href="/assets/academy-map.css?v=1">','<script type="module" src="/assets/academy-map.js?v=1"></script>']:[]),
  ...(path==='/essigakademie/degustationsbuch'?['<script type="module" src="/assets/academy-diary.js?v=1"></script>']:[]),
 ].join(''):'';

 const pageTitle=title.includes(BRAND)?title:`${title} | ${BRAND}`;
 const productData=product?productStructuredData(product,canonical,origin):null;
 const fallbackImage=status===200&&path==='/geschenkkoerbe'?'/assets/thurgauer-choerbli-920.webp':'/assets/hero.jpg';
 const imageUrl=article?.image?.url||product?.featuredImage?.url||origin+fallbackImage;
 const alternateLinks=Object.entries(alternates||{}).map(([code,route])=>'<link rel="alternate" hreflang="'+escape(code)+'" href="'+escape(origin+route)+'">').join('');
 const structuredData=[];
 if(status===200){
  if(path==='/')structuredData.push({'@context':'https://schema.org','@type':'Store','@id':origin+'/#store',name:BRAND,url:origin+'/',email:EMAIL,telephone:PHONE,parentOrganization:{'@id':origin+'/#organization'},description:'Lädeli in Maischhausen (Gemeinde Aadorf, Thurgau) mit regionalen Spezialitäten, Geschenkkörben und Abholung von Onlinebestellungen.',address:{'@type':'PostalAddress',streetAddress:'Hauptstrasse 90',postalCode:'8357',addressLocality:'Guntershausen',addressRegion:'Thurgau',addressCountry:'CH'},openingHoursSpecification:[{'@type':'OpeningHoursSpecification',dayOfWeek:['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],opens:'08:00',closes:'21:00'}]});
  if(path==='/')structuredData.push({'@context':'https://schema.org','@type':'Organization','@id':origin+'/#organization',name:BRAND,url:origin+'/',email:EMAIL,telephone:PHONE,logo:origin+'/assets/logo.png',sameAs:['https://www.instagram.com/biottoslaedeli.ch/','https://www.youtube.com/@biottosladeli']},{'@context':'https://schema.org','@type':'WebSite','@id':origin+'/#website',publisher:{'@id':origin+'/#organization'},name:BRAND,url:origin+'/',inLanguage:['de-CH','en']});
  if(path==='/kontakt')structuredData.push({'@context':'https://schema.org','@type':'FAQPage',mainEntity:pickupFaq.map(({question,answer})=>({'@type':'Question',name:question,acceptedAnswer:{'@type':'Answer',text:answer}}))});
  if(article)structuredData.push({'@context':'https://schema.org','@type':'BlogPosting',headline:article.title,datePublished:article.publishedAt,author:{'@type':'Organization','@id':origin+'/#organization',name:BRAND},publisher:{'@type':'Organization','@id':origin+'/#organization',name:BRAND},mainEntityOfPage:canonical,image:article.image?.url});
  if(productData)structuredData.push(productData,{'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Sortiment',item:origin+'/sortiment'},{'@type':'ListItem',position:2,name:product.title,item:canonical}]});
 }

 return `<!doctype html><html lang="${escape(language)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(pageTitle)}</title><meta name="description" content="${escape(description)}"><link rel="canonical" href="${escape(canonical)}">${alternateLinks}${status!==200||noindex||['/suche','/warenkorb'].includes(path)?'<meta name="robots" content="noindex">':''}<meta property="og:title" content="${escape(pageTitle)}"><meta property="og:site_name" content="${BRAND}"><meta property="og:locale" content="${language==='en'?'en_GB':'de_CH'}"><meta property="og:description" content="${escape(description)}"><meta property="og:type" content="${article?'article':product?'product':'website'}"><meta property="og:url" content="${escape(canonical)}"><meta property="og:image" content="${escape(imageUrl)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escape(pageTitle)}"><meta name="twitter:description" content="${escape(description)}"><meta name="twitter:image" content="${escape(imageUrl)}"><meta name="theme-color" content="#002d1d"><link rel="stylesheet" href="/assets/base.css"><link rel="stylesheet" href="/assets/journal.css?v=5"><link rel="stylesheet" href="/assets/sections.css?v=sortiment-20261213"><link rel="stylesheet" href="/assets/site.css?v=geschenkdetails-20261215">${path==='/ueber-uns'?'<link rel="stylesheet" href="/assets/about-portrait.css">':''}<link rel="stylesheet" href="/assets/cart.css?v=3"><script src="/assets/app.js?v=gift-lists-20261214" type="module"></script><link rel="stylesheet" href="/assets/imagefilm.css?v=hofkino-20261211"><script src="/assets/imagefilm.js?v=hofkino-20261211" type="module"></script><link rel="stylesheet" href="/assets/most-gallery.css?v=capacity-3"><script src="/assets/most-gallery.js?v=capacity-3" type="module"></script><link rel="stylesheet" href="/assets/garden.css?v=garden-editorial-5">${path==='/'||path==='/geschenk-konfigurator'||path==='/geschenkkoerbe'||path.startsWith('/produkte/')?'<link rel="stylesheet" href="/assets/balsamico-visit.css?v=gift-lists-20261214">':''}${path==='/'?'<link rel="stylesheet" href="/assets/discovery.css?v=1"><script type="module" src="/assets/balsamico-visit.js?v=gift-lists-20261214"></script>':''}${academyAssets}${structuredData.map(data=>`<script type="application/ld+json">${json(data)}</script>`).join('')}</head><body${language==='en'?' lang="de-CH"':''}><a class="skip-link" href="#MainContent">Zum Inhalt springen</a><div class="announcement"${path==='/' ? ' data-nosnippet' : ''}><span class="sr-only">${freeShippingBanner} · Spezialitäten aus dem Thurgau · Mit Sorgfalt hausgemacht · Persönliche Geschenke · Abholung in Guntershausen</span><div class="announcement-marquee"><div class="announcement-marquee-track"><div class="announcement-marquee-copy">${icon('leaf')}<span class="announcement-marquee-message"><span>${freeShippingBanner}</span><span>Spezialitäten aus dem Thurgau</span><span>Mit Sorgfalt hausgemacht</span><span>Persönliche Geschenke</span><span>Abholung in Guntershausen</span></span></div><div class="announcement-marquee-copy">${icon('leaf')}<span class="announcement-marquee-message"><span>${freeShippingBanner}</span><span>Spezialitäten aus dem Thurgau</span><span>Mit Sorgfalt hausgemacht</span><span>Persönliche Geschenke</span><span>Abholung in Guntershausen</span></span></div></div></div></div><header class="header"><a class="brand" href="/" aria-label="Biottos Lädeli – Startseite"><picture><source type="image/webp" srcset="/assets/logo-420.webp 420w, /assets/logo-740.webp 740w" sizes="(min-width: 1200px) 370px, (max-width: 399px) 45vw, 210px"><img class="bundled-logo" src="/assets/logo.png" width="740" height="296" alt="Biottoslädeli.ch" loading="eager" fetchpriority="high" decoding="async"></picture></a><details class="mobile-nav"><summary aria-label="Hauptmenü öffnen">☰</summary>${nav(path)}</details><nav class="desktop-nav" aria-label="Hauptmenü">${nav(path)}</nav><div class="header-actions"><a class="icon-link" href="/suche" aria-label="Produkte suchen">${icon('search')}</a><a class="icon-link cart-link" href="https://biottoslaedeli.myshopify.com/cart" data-cart-open aria-haspopup="dialog" aria-controls="CartDrawer" aria-label="Warenkorb öffnen">${icon('cart')}<span class="cart-count" data-cart-count hidden>0</span></a></div></header><main id="MainContent" tabindex="-1"${language==='en'?' lang="en"':''}>${content}</main><footer class="footer container"><p>Biottos Lädeli · Hauptstrasse 90, 8357 Guntershausen (Maischhausen) · Mo–Sa 08:00–21:00 Uhr · Sonntag geschlossen</p><p>Telefon: <a href="tel:${PHONE}">${PHONE_DISPLAY}</a></p><nav aria-label="Footer"><ul><li><a href="/sortiment">Sortiment</a></li><li><a href="/essigakademie">Essigakademie</a></li><li><a href="/kochservice">Kochservice mit Lucia</a></li><li><a href="/geschenk-konfigurator">Geschenk konfigurieren</a></li><li><a href="${BLOG_PATH}">Aus dem Lädeli</a></li><li><a href="/kontakt">Kontakt</a></li><li><a href="${PRESS_PATH}">Presse</a></li><li><a href="${VINEGAR_GUIDES['de-CH']}">Apfelessig und Apfelbalsamico</a></li><li><a href="${VINEGAR_GUIDES.en}" hreflang="en" lang="en">English</a></li>${Object.entries(policyNames).filter(([k])=>shop?.[k]?.body).map(([k,[handle,label]])=>`<li><a href="/rechtliches/${handle}">${label}</a></li>`).join('')}</ul></nav><small>© ${new Date().getFullYear()} ${BRAND}</small><p class="salisepp-footer-note"><small><a href="https://www.salisepp.ch/">Salisepp.ch</a> · Webseiten zum Selbstbearbeiten und virtuelle 360°-Rundgänge</small></p></footer><dialog id="CartDrawer" class="cart-drawer" aria-labelledby="CartTitle"><header class="drawer-header"><h2 id="CartTitle">Warenkorb</h2><button class="icon-link" type="button" data-cart-close aria-label="Warenkorb schliessen">${icon('close')}</button></header><div data-cart-content aria-live="polite"><p>Warenkorb wird geladen.</p></div><p data-cart-message role="status"></p><p id="CartError" role="alert"></p></dialog><div id="CartStatus" class="sr-only" role="status"></div><div class="cart-confirmation" data-cart-confirmation hidden><span aria-hidden="true" class="cart-confirmation-check">✓</span><span data-cart-confirmation-text></span><button type="button" data-cart-open aria-haspopup="dialog" aria-controls="CartDrawer">Ansehen</button></div><script type="application/json" id="site-data">${json({product:product||null})}</script></body></html>`;
}
export function imageFilm(product){return `<section class="imagefilm container" aria-labelledby="ImagefilmHeading"><div class="imagefilm-copy"><p class="imagefilm-eyebrow">BIOTTOS LÄDELI · THURGAU</p><h2 id="ImagefilmHeading">Vom Apfel zum Most</h2><p>Ein Blick in die Mosterei: So wird aus Thurgauer Äpfeln unser Süssmost.</p><span class="imagefilm-duration">Hoffilm · 35 Sekunden</span></div><div class="imagefilm-media" data-imagefilm><video width="1920" height="1080" poster="/assets/hoffilm-most-poster.webp" preload="none" playsinline tabindex="-1" aria-label="Vom Apfel zum Most – Imagefilm von Biottos Lädeli" data-film-video data-src="/assets/imagefilm.mp4"><p><a href="/assets/imagefilm.mp4">Film direkt öffnen</a></p></video><button class="imagefilm-play" type="button" data-film-play aria-label="Film ansehen: Vom Apfel zum Most"><span class="imagefilm-play-circle" aria-hidden="true">▶</span></button><p class="imagefilm-error" data-film-error role="status" hidden>Der Film konnte nicht gestartet werden. <a href="/assets/imagefilm.mp4">Film direkt öffnen</a></p><noscript><p class="imagefilm-nojs"><a href="/assets/imagefilm.mp4">Film ansehen</a></p></noscript></div><div class="imagefilm-shop"><img class="imagefilm-product" src="/assets/suessmost-3-liter.webp" width="800" height="960" alt="Süssmost im 3-Liter-Gebinde von Biottos Lädeli" loading="lazy"><div class="imagefilm-shop-copy"><h3>Thurgauer Süssmost</h3>${product?`<a class="imagefilm-details" href="${productUrl(product)}">Zum Süssmost ${icon('arrow')}</a>`:''}</div><div class="imagefilm-purchase">${product?`<p class="imagefilm-price" data-price>${money((product.variants.find(v=>v.availableForSale)||product.variants[0]).price)}</p>${buyForm(product,{idSuffix:'-film'})}`:'<a class="button" href="/sortiment?kategorie=S%C3%A4fte">Süssmost entdecken</a>'}</div></div></section>`;}
function vinegarShowcase(products){
 return `<section class="bt-vinegar-home bt-vinegar-near-hero" id="essig-balsamico-entdecken" aria-labelledby="BtVinegarHeading"><h2 id="BtVinegarHeading">Essig &amp; Balsamico entdecken</h2><span class="mosti-mascot"><img src="/assets/mosti-domino.webp" width="420" height="432" alt="Mosti, unser Apfelmaskottchen" loading="lazy"></span>${vinegarLineup(products)}<button class="bt-degu-secondary" type="button" data-bt-labels aria-haspopup="dialog" hidden>Flaschen im Detail ansehen</button>
 <dialog class="vinegar-dialog" data-bt-label-dialog aria-labelledby="BtLabelsHeading"><div class="vinegar-dialog-header"><h2 id="BtLabelsHeading">Unsere Flaschen im Detail</h2><form method="dialog"><button aria-label="Ansicht schliessen" autofocus>${icon('close')}</button></form></div><div class="vinegar-detail-grid">${vinegarTiles(products,{detail:true})}</div></dialog></section>`;
}
const marketIsOpen=()=>Date.now()<Date.parse('2026-12-12T20:00:00+01:00');
function marketDetails(){
 return marketIsOpen()?'<section class="container bt-editorial-note" id="weihnachtsmarkt-aadorf" aria-labelledby="BtMarketTitle"><p class="bt-editorial-kicker">AADORF · STAND 17</p><h2 id="BtMarketTitle">Weihnachtsmarkt Aadorf</h2><p>Samstag, 12. Dezember · 12–20 Uhr · Hauptstrasse</p><a href="/sortiment">Unser Sortiment ansehen ↗</a></section>':'';
}
function tastingExperience(products){
 const balsamico=products.find(p=>p.handle==='apfelbalsamico');
 const bottle=balsamico?.featuredImage;
 const balsamicoUrl=balsamico?productUrl(balsamico):'';
 const market=marketIsOpen()?'<aside aria-label="Weihnachtsmarkt Aadorf"><a class="bt-market bt-market-link" href="#weihnachtsmarkt-aadorf"><strong>Weihnachtsmarkt Aadorf</strong><span>12. Dezember · 12–20 Uhr · Stand 17, Hauptstrasse</span><span aria-hidden="true">↗</span></a></aside>':'';
 const subject=encodeURIComponent('Private Balsamico-Degustation – Anfrage');
 const template=encodeURIComponent('Guten Tag Biottos Lädeli\n\nIch interessiere mich für eine private Balsamico-Degustation.\n\nAnzahl Personen: \nWunschtermin: \n\nFreundliche Grüsse');
 const emailLink='mailto:'+EMAIL+'?subject='+subject+'&body='+template;
 return `${market}<section id="degustation" aria-labelledby="DegustationTitle">
 <div class="bt-degu-wrap"><div class="bt-degu-copy"><div class="bt-degu-intro">
 <p class="bt-degu-eyebrow">MAISCHHAUSEN TG</p>
 <h1 id="DegustationTitle">${balsamicoUrl?`<a class="bt-degu-title-link" href="${escape(balsamicoUrl)}">Apfelbalsamico</a>`:'Apfelbalsamico'}</h1>
 <p class="bt-degu-story">Aus 33 Thurgauer Apfelsorten.</p></div>
 <div class="bt-degu-actions">${balsamicoUrl?'<a class="bt-degu-button" href="'+escape(balsamicoUrl)+'">Balsamico bestellen</a>':''}<a class="bt-degu-request-link" href="#BtDegustationRequest">Degustation anfragen <span aria-hidden="true">→</span></a></div>

 <div class="bt-degu-links"><a href="#genusswelt">Genusswelt entdecken</a><a href="#balsamico-geschichte">Die Geschichte unseres Lädelis kennenlernen</a></div>
 </div>${bottle?'<figure class="bt-degu-photo"><a aria-label="Apfelbalsamico ansehen" href="'+escape(balsamicoUrl)+'">'+image(bottle,{title:'Öpfelbalsamico von Biottos Lädeli',loading:'eager',width:600,sizes:'(max-width: 749px) 35vw, 33vw'})+'</a></figure>':''}</div>
 <div class="bt-degu-request-row"><details class="bt-degu-request" id="BtDegustationRequest"><summary>Wunschtermin anfragen <span aria-hidden="true">+</span></summary><div class="bt-degu-panel">
 <form id="BtDegustationForm" data-recipient="${escape(EMAIL)}" data-subject="${escape(subject)}" hidden>
 <label for="BtDegustationDate">Wunschtermin <span>(optional)</span></label>
 <input id="BtDegustationDate" name="date" type="date">
 <label for="BtDegustationPeople">Anzahl Personen</label>
 <select id="BtDegustationPeople" name="people" required><option value="" disabled selected>Bitte auswählen</option>${Array.from({length:10},(_,i)=>'<option value="'+(i+1)+'">'+(i+1)+'</option>').join('')}</select>
 <button class="bt-degu-button" type="submit">E-Mail öffnen</button></form>
 <p>Bis 10 Personen. Den Termin bestätigen wir persönlich. Vor Ort: bar oder TWINT.</p><p class="bt-degu-mail-note">Die Anfrage senden Sie in Ihrer E-Mail-App.</p>
 <p><a href="${escape(emailLink)}">${EMAIL}</a> · <a href="tel:${PHONE}">${PHONE_DISPLAY}</a></p>
 </div></details></div>
 <dialog id="BtDegustationDialog" class="bt-degu-dialog" aria-labelledby="BtDegustationDialogTitle">
 <div class="bt-degu-dialog-inner"><div class="bt-degu-dialog-head"><h2 id="BtDegustationDialogTitle">Wunschtermin wählen</h2><button type="button" data-bt-degu-close aria-label="Terminfenster schliessen">×</button></div><div data-bt-degu-fields></div></div>
 </dialog>
 ${vinegarShowcase(products)}
 <div class="bt-degu-history" id="balsamico-geschichte">
 <div><h2>Von der Stickerei zur Manufaktur.</h2><p>Wo früher gestickt wurde, stellen wir heute unseren Öpfelbalsamico her. <a href="#ImagefilmHeading">Im Hoffilm zeigen wir den Weg vom Apfel zum Most.</a></p></div>
 <div><h2>Tag des Balsamicos</h2><p>Wir planen einen Tag auf unserem Hof: die ganze Geschichte vom Apfel bis zum Balsamico kennenlernen und zum Schluss gemeinsam degustieren. Der Termin steht noch nicht fest.</p></div>
 </div></section>`;
}
const appleBalsamicStoryPath=`${BLOG_PATH}/was-in-unserem-apfelbalsamico-steckt`;
function pressCoverage(){
 const cards=pressReports.map(a=>{
  const url=a.mirror||a.url;
  const photo=a.photo ? `<figure><img src="${escape(a.photo.url)}" ${a.mirror ? `srcset="${escape(a.photo.url)} 720w, /assets/biottos-josef-apfel-1200.webp 1200w" sizes="(min-width: 780px) 390px, calc(100vw - 36px)"` : ""} width="${a.photo.width}" height="${a.photo.height}" alt="${escape(a.photo.alt)}" loading="lazy" decoding="async"><figcaption>Josef Ignaz Zehnder im Biottos Lädeli</figcaption></figure>` : "";
  return `<article class="bt-press-story ${a.photo ? "bt-press-feature" : ""}">${photo}<div class="bt-press-copy"><p class="bt-press-source">${escape(a.outlet)} <time datetime="${a.date}">${escape(a.dateLabel)}</time></p><h3><a href="${escape(url)}">${escape(a.title)}</a></h3><p class="bt-press-deck">${escape(a.summary)}</p><div class="bt-press-links"><a href="${escape(url)}">Originalartikel lesen ${icon("arrow")}</a>${a.mirror ? `<a href="${escape(a.url)}">Auch im Tagblatt</a>` : ""}</div></div></article>`;
 }).join("");
 return `<section class="container bt-press bt-editorial-press" id="presse" aria-labelledby="BtPressHeading"><h2 id="BtPressHeading">Bekannt aus der Zeitung</h2><div class="bt-press-stories">${cards}</div></section>`;
}
function tastingDetailPhoto(){
 return `<section class="container bt-editorial-note bt-esencia" aria-labelledby="BtEsenciaTitle"><img src="/assets/esencia-de-manzana-original.webp" width="1100" height="1467" alt="Originales Pipettenfläschchen Öpfelbalsamico – Esencia de manzana von Biottos Lädeli" loading="lazy" decoding="async"><div><p class="bt-editorial-kicker">BALSAMICO-DEGUSTATION</p><h2 id="BtEsenciaTitle">Ein paar Tropfen zum Schluss.</h2><a href="#BtDegustationRequest">Degustation anfragen ↗</a></div></section>`;
}
function thurgauerChoerbli(products){
 const media='/assets/thurgauer-choerbli-520.webp',mediaLg='/assets/thurgauer-choerbli-920.webp';
 const photo=(handle,size,title)=>{
  const product=products.find(item=>item.handle===handle);
  const shot=size?product?.variants?.find(variant=>variant.title.replace(/\s/g,'').toLowerCase()===size)?.image:product?.featuredImage;
  return shot?image(shot,{title,width:320,sizes:'(min-width: 800px) 110px, 34vw'}):'';
 };
 const variantFor=(handle,size)=>{
  const product=products.find(item=>item.handle===handle);
  const exact=size?product?.variants?.find(variant=>variant.title.replace(/\s/g,'').toLowerCase()===size):product?.variants?.[0];
  return exact?{url:productUrl(product)+(size?'?variant='+encodeURIComponent(exact.id.split('/').pop()):''),available:isPurchasable(exact)}:null;
 };
 const basket=products.find(item=>item.handle==='thurgauer-choerbli');
 const basketReady=basket?.variants?.some(isPurchasable);
 const cards=giftItems('thurgauer-choerbli').map(([name,handle,size])=>[
  name,displaySize(size),photo(handle,size,name),variantFor(handle,size)
 ]);
 return `<section class="container bt-choerbli bt-season-gift" id="thurgauer-choerbli" aria-labelledby="BtChoerbliHeading">
 <figure class="bt-choerbli-main"><img src="${media}" srcset="${media} 520w, ${mediaLg} 920w" sizes="(min-width: 800px) 42vw, 92vw" width="520" height="693" loading="lazy" decoding="async" alt="Thurgauer Chörbli von Biottos Lädeli, mit Birnenweggen und goldenem Band"></figure>
 <div class="bt-choerbli-copy"><h2 id="BtChoerbliHeading">Thurgauer Chörbli</h2>
 <p class="bt-choerbli-intro">Vier Spezialitäten aus dem Lädeli.</p>
 <details class="bt-choerbli-contents"><summary>Inhalt ansehen</summary><ul class="bt-choerbli-items" aria-label="Inhalt des Thurgauer Chörblis">${cards.map(([name,amount,src,link])=>{
  const tile=`${src?'<div class="bt-choerbli-thumb">'+src+'</div>':''}<span><strong>${name}</strong>${amount?'<small>'+amount+'</small>':''}${link?'<span class="bt-choerbli-tile-action">'+(link.inquiry?'Anfragen':link.available?'Einzeln bestellen':'Produkt ansehen')+'</span>':''}</span>`;
  return link?`<li class="bt-choerbli-linked"><a class="bt-choerbli-tile${src?'':' bt-choerbli-tile--text'}" href="${escape(link.url)}">${tile}</a></li>`:`<li>${tile}</li>`;
 }).join('')}</ul></details>
 <div class="bt-choerbli-actions">${basketReady?`<strong class="bt-choerbli-price">${productPrice(basket)}</strong>`:''}${hostedBasketOrder(basket,'Chörbli in den Warenkorb')}</div></div></section>`;
}
const featuredGiftBaskets=[
 {handle:'thurgauer-apfelharass',title:'Thurgauer Apfelharass',photo:'https://cdn.shopify.com/s/files/1/0967/9559/0922/files/thurgauer-apfelharass.jpg?v=1797018038',intro:'Vier Spezialitäten rund um den Thurgauer Apfel.',contents:[['Biottos Apfelsaft'],['Öpfelessig','apfelessig','100ml'],['Öpfelbalsamico','apfelbalsamico','100ml'],['Gedörrte Zwetschgen','gedorrte-zwetschgen']]},
 {handle:'thurgauer-festtags-harass',title:'Thurgauer Festtags-Harass',photo:'https://cdn.shopify.com/s/files/1/0967/9559/0922/files/thurgauer-festtags-harass.jpg?v=1797018038',intro:'Fünf Spezialitäten für festliche Genussmomente.',contents:[['Quittenpunsch','quittenpunsch'],['Birnensaft'],['Birnel','birnel'],['Hausgemachte Brezeli','hausgemachte-brezeli'],['Apfelbalsamico','apfelbalsamico']]}
];
// Shopify set descriptions define the contents. Single-product sizes may differ.
function giftItems(handle,variant){
 if(handle==='thurgauer-choerbli') return [
  ['Thurgauer Birnenweggen','birnenweggen'],['Birä Balsamico','birnen-balsamico','100ml'],
  ['Tomatensauce','tomatensauce','250ml'],['Öpfelbalsamico','apfelbalsamico','100ml']
 ];
 if(handle==='birnen-duo') return [['Birnen-Balsamico','birnen-balsamico','100ml'],['Birnenessig',null,'100ml']];
 if(handle==='balsamico-duo'){
  const size=variant?.title.match(/^2\s*[×x]\s*(\d+)\s*ml$/i)?.[1];
  const amount=size?size+'ml':undefined;
  return [['Apfelbalsamico','apfelbalsamico',amount],['Birnen-Balsamico','birnen-balsamico',amount]];
 }
 return featuredGiftBaskets.find(item=>item.handle===handle)?.contents;
}
const displaySize=size=>size?.replace(/(\d)ml$/,'$1 ml')||'';
function giftDetails(product,selected,products=[]){
 if(!giftItems(product.handle))return '';
 const dynamic=product.handle==='balsamico-duo';
 const variants=dynamic?product.variants:[undefined];
 const current=dynamic&&(selected||variants.find(isPurchasable)||variants[0]);
 const lists=variants.map(variant=>{
  const state=dynamic?` data-set-variant="${escape(variant.id.split('/').pop())}"${variant===current?'':' hidden'}`:'';
  const rows=giftItems(product.handle,variant).map(([name,handle,size])=>{
   const single=handle&&products.find(p=>p.handle===handle);
   const exact=size&&single?.variants?.find(v=>v.title.replace(/\s/g,'').toLowerCase()===size);
   const target=single&&(!size||exact)?productUrl(single)+(exact?'?variant='+encodeURIComponent(exact.id.split('/').pop()):''):'';
   return `<li>${target?`<a href="${escape(target)}">${escape(name)}</a>`:`<span>${escape(name)}</span>`}${size?`<span class="bt-set-size">${escape(displaySize(size))}</span>`:''}</li>`;
  });
  return `<ul class="bt-set-list" aria-label="Inhalt: ${escape(product.title)}"${state}>${rows.join('')}</ul>`;
 });
 return `<details class="bt-choerbli-contents"><summary>Inhalt ansehen</summary>${lists.join('')}</details>`;
}
function hostedBasketOrder(product,label){
 const variant=product?.variants?.find(isPurchasable);
 const id=variant?.id?.match(/^gid:\/\/shopify\/ProductVariant\/([0-9]{1,20})$/)?.[1];
 return id?`<a class="bt-degu-button" data-cart-add="${id}" href="https://biottoslaedeli.myshopify.com/cart/add?id=${id}&amp;quantity=1&amp;return_to=%2Fcart">${escape(label)}</a>`:'<span class="bt-gift-pending">Noch nicht online bestellbar</span>';
}
const seasonalBasketHandles=new Set(['thurgauer-choerbli',...featuredGiftBaskets.map(item=>item.handle)]);
function seasonalGiftBaskets(products){
 return `<section class="container bt-season-gifts" id="weitere-harasse" aria-label="Weitere Thurgauer Geschenke">${featuredGiftBaskets.map(item=>{
  const product=products.find(p=>p.handle===item.handle);
  const ready=product?.variants.some(isPurchasable);
  return `<article class="bt-season-gift" id="${escape(item.handle)}"><figure>${image({url:item.photo,width:1536,height:2048},{title:item.title,width:600,sizes:'(min-width: 750px) 45vw, 90vw'})}</figure><div><h2>${escape(item.title)}</h2><p>${escape(item.intro)}</p>${giftDetails(item,undefined,products)}${ready?`<p data-price>${productPrice(product)}</p>`:''}${hostedBasketOrder(product,'In den Warenkorb')}</div></article>`;
 }).join('')}</section>`;
}
function discoveryProduct(product,{id,idea}){
 const selected=product.variants.find(isPurchasable)||product.variants[0];
 const {img,note}=cardPhoto(product,selected);
 const url=productUrl(product);
 return `<article class="product-card discovery-product">
  ${img?`<a class="product-image discovery-image" href="${url}">${image(img,{title:product.title,width:320,sizes:'(min-width: 800px) 260px, (min-width: 375px) 36vw, 85vw'})}</a>`:''}
  <div><h3><a href="${url}">${escape(product.title)}</a></h3><p class="discovery-idea">${escape(idea)}</p>
  ${pricePending(product)?'':`<p class="discovery-product-price" data-price>${variantPrice(selected)}</p>`}
  <p class="product-gallery-note" data-card-image-note ${note?'':'hidden'}>${escape(note)}</p>
  ${buyForm(product,{idSuffix:`-genusswelt-${id}`})}</div>
 </article>`;
}
export function home(products){
 return `${tastingExperience(products)}${pressCoverage()}${marketDetails()}<nav class="container bt-home-choices" aria-label="Mehr aus Maischhausen">
 <a href="/geschenkkoerbe">Geschenkkörbe <span aria-hidden="true">↗</span></a>
 <a href="/sortiment?kategorie=S%C3%A4fte">Süssmost <span aria-hidden="true">↗</span></a>
 <a href="/sortiment?kategorie=Essig%20%26%20Balsamico">Essig &amp; Balsamico <span aria-hidden="true">↗</span></a>
 <a href="/saisonales">Saisonales <span aria-hidden="true">↗</span></a>
 </nav>${discovery(products,discoveryProduct)}${thurgauerChoerbli(products)}${seasonalGiftBaskets(products)}
 <section class="container bt-build-invite" aria-label="Individuelles Geschenk"><strong>Lieber selbst zusammenstellen?</strong><a class="bt-degu-secondary" href="/geschenk-konfigurator">Spezialitäten auswählen ${icon('arrow')}</a><a href="/firmengeschenke">Geschenke für Firmen</a></section>
 <section class="container bt-lucia-home" aria-labelledby="BtLuciaTeaser"><div><p class="cooking-eyebrow">KOCHSERVICE IM THURGAU</p><h2 id="BtLuciaTeaser">Lucia kocht für dich</h2><p>Für Anlässe mit bis zu 20 Personen. Das Menü stellt ihr gemeinsam zusammen.</p><a class="bt-degu-secondary" href="/kochservice">Lucias Kochservice entdecken</a></div><img src="/assets/lucia-kocht.jpg" width="1170" height="1463" alt="Lucia Zehnder, Köchin EFZ" loading="lazy" decoding="async"></section>
 ${tastingDetailPhoto()}${imageFilm(products.find(p=>/s[üu]ssmost|apfelmost/i.test(p.title)))}${blogTeaser()}`;
}
export function giftConfigurator(products){
 const cards=products.filter(product=>!pricePending(product)).map(product=>{
  const handle=escape(product.handle);
  const first=product.variants.find(variant=>variant.availableForSale)||product.variants[0];
  const soldOut=!product.variants.some(variant=>variant.availableForSale);
  const variantControl=product.variants.length>1
   ? `<label class="gift-builder-label" for="GiftVariant-${handle}">Variante</label><select id="GiftVariant-${handle}" data-gift-variant disabled>${product.variants.map(variant=>`<option value="${escape(variant.id)}" data-price="${escape(variant.price.amount)}" data-currency="${escape(variant.price.currencyCode)}" ${variant.id===first.id?'selected':''} ${variant.availableForSale?'':'disabled'}>${escape(variant.title)} · ${variantPrice(variant)}${hasPrice(variant)&&!variant.availableForSale?' · Ausverkauft':''}</option>`).join('')}</select>`
   : `<input type="hidden" data-gift-variant value="${escape(first.id)}" data-price="${escape(first.price.amount)}" data-currency="${escape(first.price.currencyCode)}" disabled>`;
  return `<article class="gift-builder-item" data-gift-item data-gift-available="${!soldOut}" data-gift-search="${escape(`${product.title} ${product.productType}`.toLocaleLowerCase('de'))}">
    <div class="gift-builder-choice"><input id="GiftSelect-${handle}" type="checkbox" data-gift-select ${soldOut?'disabled':''}><label for="GiftSelect-${handle}"><span>${soldOut?'Ausverkauft':'Zum Geschenk hinzufügen'}: ${escape(product.title)}</span></label></div>
    <div class="gift-builder-image">${image(product.featuredImage,{title:product.title,width:600,loading:'lazy',sizes:'(min-width: 1000px) 22vw, (min-width: 600px) 42vw, 90vw'})}</div>
    <div class="gift-builder-details"><h2>${escape(product.title)}</h2><p class="gift-builder-type">${escape(product.productType||'Spezialität')}</p><p class="gift-builder-price" data-gift-price>${money(first.price)}${product.variants.length>1?' · ab':''}</p><div class="gift-builder-selection">${variantControl}<label class="gift-builder-label" for="GiftQuantity-${handle}">Menge</label><input id="GiftQuantity-${handle}" type="number" min="1" max="250" step="1" value="1" data-gift-quantity disabled><a class="gift-item-details-link" href="${productUrl(product)}">Produktdetails</a></div></div>
   </article>`;
 }).join('');
 return `<section class="container page-content gift-builder-page"><nav class="breadcrumbs" aria-label="Brotkrumennavigation"><a href="/">Startseite</a><span aria-hidden="true"> / </span><span>Geschenk zusammenstellen</span></nav><h1>Geschenk zusammenstellen</h1><p class="gift-builder-intro">Tippe rechts auf +, um ein Produkt auszuwählen.</p><details class="gift-message"><summary id="GiftMessageTitle">Grusskarte hinzufügen <span>(optional)</span></summary><div class="gift-message-presets" aria-label="Textvorschläge"><span>Textvorschlag:</span><button type="button" data-greeting-preset="Alles Liebe! Ich wünsche dir viel Freude damit.">Alles Liebe</button><button type="button" data-greeting-preset="Herzliche Gratulation und die besten Wünsche!">Herzliche Gratulation</button><button type="button" data-greeting-preset="Ein herzliches Dankeschön!">Danke sagen</button></div><label for="GiftMessage">Dein Grusstext <span>(optional)</span></label><textarea id="GiftMessage" name="greetingCard" form="GiftConfigurator" rows="5" maxlength="500" placeholder="Beginne hier mit deiner persönlichen Nachricht …" aria-describedby="GiftMessageHelp GiftMessageCount" data-gift-message></textarea><div class="gift-message-meta"><small id="GiftMessageHelp">Bis zu 500 Zeichen. Die Nachricht wird mit deiner Bestellung übermittelt.</small><small id="GiftMessageCount" data-gift-message-count aria-live="polite">0 / 500</small></div></details><label class="gift-builder-search-label" for="GiftSearch">Produkte filtern</label><input id="GiftSearch" type="search" placeholder="Zum Beispiel Süssmost" data-gift-search-input><form id="GiftConfigurator"><div class="gift-builder-grid">${cards||'<p>Momentan sind keine Produkte verfügbar.</p>'}</div><aside class="gift-builder-summary" aria-live="polite"><div><p class="gift-builder-count" data-gift-count>0 Produkte ausgewählt</p><p class="gift-builder-total"><strong data-gift-total>CHF 0.00</strong></p></div><button class="button" type="submit" data-gift-submit disabled>In den Warenkorb</button><p data-gift-error class="form-error" role="alert"></p></aside><p class="checkout-note gift-builder-note">Die Auswahl kommt als einzelne Produkte in den Warenkorb. Verfügbarkeit und Preise werden im Warenkorb geprüft. Verpackung und Versand siehst du im Checkout.</p></form><noscript><p class="checkout-note">Bitte aktiviere JavaScript, um dein Geschenk zusammenzustellen und in den Warenkorb zu legen.</p></noscript></section>`;
}

export function listing(products,{q='',category='',gifts=false,search=false,seasonal=false}={}){
 const categoryOf=p=>p.handle==='apfelbalsamico'&&!p.productType?'Essig & Balsamico':p.productType;
 const categories=[...new Set(products.map(categoryOf).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'de'));
 const normalized=q.toLocaleLowerCase('de');
 const isSeasonal=p=>seasonalBasketHandles.has(p.handle)||(p.tags||[]).some(tag=>['saisonal','saisonales'].includes(String(tag).trim().toLocaleLowerCase('de')));
 const filtered=products.filter(p=>(!gifts||q||!seasonalBasketHandles.has(p.handle))&&(!gifts||['Geschenkskorb','Geschenksets'].includes(p.productType))&&(!seasonal||isSeasonal(p))&&(!category||categoryOf(p)===category)&&(!q||`${p.title} ${p.description} ${p.productType}`.toLocaleLowerCase('de').includes(normalized)));
 const heading=search?'Produkte suchen':gifts?'Geschenkkörbe und Duos aus dem Thurgau':seasonal?'Saisonales':'Unser Sortiment';
 const tabs=!gifts&&!search?`<nav class="catalog-tabs" aria-label="Sortiment"><a href="/sortiment" ${seasonal?'':'aria-current="page"'}>Alle Produkte</a><a href="/saisonales" ${seasonal?'aria-current="page"':''}>Saisonales</a></nav>`:'';
 const empty=seasonal?'<div class="seasonal-empty"><h2>Neue saisonale Produkte folgen bald</h2><p>Entdecke bis dahin die Spezialitäten aus unserem Sortiment.</p><a class="text-link" href="/sortiment">Alle Produkte ansehen</a></div>':'<p>Keine passenden Produkte gefunden. Probiere einen anderen Suchbegriff.</p>';
 return `<section class="container page-content"><h1>${heading}</h1>${gifts?'<p class="editorial">Geschenkkörbe und Geschenkharassen aus dem Thurgau: Entdecke die aktuelle Auswahl, vergleiche Inhalte und Preise oder stelle dein Geschenk selbst zusammen. Abholung in Guntershausen (Maischhausen), Gemeinde Aadorf.</p><p><a class="journal-read" href="/firmengeschenke">Geschenke für Mitarbeitende und Kunden anfragen →</a></p>':''}${tabs}<form class="catalog-filter" action="${search?'/suche':gifts?'/geschenkkoerbe':seasonal?'/saisonales':'/sortiment'}" method="get"><div><label for="CatalogSearch">Produkt suchen</label><input id="CatalogSearch" type="search" name="q" value="${escape(q)}" placeholder="Zum Beispiel Süssmost"></div>${!gifts?`<div><label for="Category">Kategorie</label><select id="Category" name="kategorie"><option value="">Alle Produkte</option>${categories.map(c=>`<option ${c===category?'selected':''} value="${escape(c)}">${escape(c)}</option>`).join('')}</select></div>`:''}<button class="button" type="submit">${icon('search')}Suchen</button>${q||category?`<a href="${gifts?'/geschenkkoerbe':seasonal?'/saisonales':'/sortiment'}">Alle anzeigen</a>`:''}</form><p class="results-count">${filtered.length} ${filtered.length===1?'Produkt':'Produkte'}</p><div class="product-grid">${filtered.map(p=>card(p,{featured:gifts})).join('')||empty}</div>${gifts?`<p class="gift-contact">Du möchtest dein Geschenk individuell zusammenstellen? <a href="/geschenk-konfigurator">Geschenk jetzt konfigurieren</a>.</p>`:''}</section>${gifts&&!q?thurgauerChoerbli(products)+seasonalGiftBaskets(products):''}${category==='Säfte'&&!search&&!seasonal&&!gifts?imageFilm(products.find(p=>/s[üu]ssmost|apfelmost/i.test(p.title))):''}`;
}
export function mostGallery(p,preferredVariant){const selected=preferredVariant||p.variants.find(v=>v.availableForSale)||p.variants[0];return `<div class="product-gallery most-gallery" data-most-gallery aria-label="Süssmost-Gebinde auswählen"><div class="most-gallery-stage" tabindex="0" aria-label="Produktbild. Mit den Pfeiltasten zwischen den Gebinden wechseln.">${image(selected.image||p.featuredImage,{title:`${p.title} · ${selected.title}`,width:1200,loading:'eager',sizes:'(min-width: 900px) 45vw, 90vw',className:'detail-main-image'})}<button type="button" class="most-arrow most-arrow-prev" data-most-step="-1" aria-label="Vorheriges Gebinde" hidden>${icon('chevron')}</button><button type="button" class="most-arrow most-arrow-next" data-most-step="1" aria-label="Nächstes Gebinde" hidden>${icon('chevron')}</button></div><div class="most-gallery-caption"><span class="most-gallery-kicker">DEIN SÜSSMOST</span><p data-most-caption aria-live="polite" aria-atomic="true">${escape(selected.title)}</p><span class="most-gallery-hint">Wähle dein Gebinde</span></div><div class="most-size-controls" role="group" aria-label="Gebindegrösse" hidden>${p.variants.map(v=>`<button type="button" data-most-variant="${escape(v.id.split('/').pop())}" aria-pressed="${v.id===selected.id}">${escape(v.title)}${v.availableForSale?'':' · Ausverkauft'}</button>`).join('')}</div></div>`;}
export function productGallery(product,preferredVariant){
 const pictures=galleryPictures(product);
 if(!pictures.length)return `<div class="product-gallery">${image(null,{title:product.title})}</div>`;
 const selected=preferredVariant||product.variants.find(isPurchasable)||product.variants[0];
 const size=photoSize(product,selected);
 const current=variantPhoto(product,selected,pictures);
 const note=size&&current.size!==size?`Kein Foto für ${size}. Abgebildet: ${current.size||current.label}.`:'';
 return `<div class="product-gallery" data-product-gallery data-selected-size="${escape(size)}"><figure class="product-gallery-main"><a href="${escape(current.url)}" target="_blank" rel="noopener" data-gallery-full aria-label="${escape(current.label)} gross öffnen">${image(current,{title:product.title,width:1200,loading:'eager',sizes:'(min-width: 900px) 50vw, 90vw',className:'detail-main-image'})}</a><figcaption aria-live="polite"><span data-gallery-caption>${escape(current.label)}</span><span class="product-gallery-note" data-gallery-note ${note?'':'hidden'}>${escape(note)}</span></figcaption></figure><nav class="product-gallery-thumbs" ${pictures.length>1?'':'hidden'} aria-label="Produktbilder auswählen">${pictures.map(img=>`<a class="product-gallery-thumb" href="${escape(img.url)}" data-gallery-image="${escape(img.url)}" data-gallery-size="${escape(img.size)}" data-gallery-alt="${escape(img.altText||product.title)}" data-gallery-label="${escape(img.label)}" ${img===current?'aria-current="true"':''} aria-label="${escape(img.label)} anzeigen">${image(img,{title:product.title,width:320,sizes:'90px'})}<span>${escape(img.label)}</span></a>`).join('')}</nav></div>`;
}
const marketProductCopy={
 apfelbalsamico:['Ein paar Tropfen zum Schluss.','Unser drei Jahre gereifter Thurgauer Apfelessig trifft auf Apfeldicksaft. 33 Apfelsorten bilden die Grundlage.','Ein paar Tropfen auf reifen Hartkäse, warmen Ofenkürbis oder Vanilleglace mit warmen Birnen.'],
 apfelessig:['Frische fürs Festessen.','Aus eigener Thurgauer Apfelernte. Der Apfelsaft vergärt mit einer Essigmutter. Danach geben wir dem Essig drei Jahre Zeit zum Reifen.','Mit Honig und Senf ins Nüsslisalat-Dressing. Ein Schuss passt auch zu Rotkabis oder Rüeblisalat.'],
 'birnen-balsamico':['Für den letzten Schliff.','Über warme Birnen und Blauschimmelkäse zum Abschluss.'],
 'balsamico-duo':['Zwei Fläschchen für den Apéro.','Zum Probieren, Teilen und Verschenken.'],
 sussmost:['Alkoholfrei anstossen.','Kühl einschenken und am Festtisch gemeinsam anstossen.'],
 quittenpunsch:['Wärmt nach dem Winterspaziergang.','Heiss einschenken, wenn alle mit kalten Händen heimkommen.'],
 weihnachtspunsch:['Zum Guetzliteller.','Mit einer Orangenscheibe warm servieren.'],
 birnel:['Zum Sonntagsfrühstück.','Ein Löffel aufs Butterbrot.'],
 tomatensauce:['Für einen gemütlichen Pastaabend.','Wenn alle am Tisch sind: Sauce erwärmen, unter die Pasta mischen und servieren.'],
 'gedorrte-zwetschgen':['Aufs Apérobrett.','Zwischen Baumnüsse und Käse legen.'],
 birnenweggen:['Zum Kaffee nach dem Festessen.','Dünn aufschneiden und teilen.'],
 'hausgemachte-brezeli':['Knusprig zu heisser Schoggi.','Für die Pause nach dem Winterspaziergang.'],
 'thurgauer-apfelharass':['Vier Spezialitäten im Harass.'],
 'thurgauer-choerbli':['Vier Spezialitäten im Chörbli.'],
 'thurgauer-festtags-harass':['Fünf Spezialitäten für die Festtage.']
};
function isGiftBasket(handle){return handle==='thurgauer-choerbli'||featuredGiftBaskets.some(item=>item.handle===handle);}
function shortProductDescription(p){
 const copy=marketProductCopy[p.handle];
 if(!copy) return `<div class="rte product-description"><h2>Produktbeschreibung</h2>${escape(p.description).split(/\n+/).map(s=>`<p>${s}</p>`).join('')}</div>`;
 const [title,...paragraphs]=copy;
 return `<div class="rte product-description bt-short-product"><h2>${escape(title)}</h2>${paragraphs.map(t=>`<p>${escape(t)}</p>`).join('')}${p.description&&p.handle!=='apfelbalsamico'&&p.handle!=='apfelessig'?`<details class="bt-product-further"><summary>${isGiftBasket(p.handle)?'Mehr zum Geschenk':'Weitere Produktangaben'}</summary><p>${escape(p.description)}</p></details>`:''}</div>`;
}
function variantLinks(p,shown){
 if(p.variants.length<2) return '';
 return `<section class="bt-variant-picker" aria-label="Verfügbare Gebinde"><p class="bt-editorial-kicker">Gebinde wählen</p><ul>${p.variants.map(v=>{
 const label=escape(variantTitle(p,v)), price=variantPrice(v);
 const id=v.id.match(/\/(\d+)$/)?.[1];
 if(!isPurchasable(v)||!id)return `<li><span class="bt-variant-disabled"><strong>${label}</strong><small>${hasPrice(v)?'Ausverkauft':'Preis folgt'}</small></span></li>`;
 return `<li><a href="${productUrl(p)}?variant=${id}#bestellen"${v.id===shown.id?' aria-current="true"':''}><strong>${label}</strong><small>${price}</small></a></li>`;
 }).join('')}</ul></section>`;
}
export function productPage(p,preferredVariant){const shown=preferredVariant||p.variants.find(isPurchasable)||p.variants[0];return `<section class="container page-content"><nav class="breadcrumbs" aria-label="Brotkrumennavigation"><a href="/sortiment">Sortiment</a><span aria-hidden="true"> / </span><span>${escape(p.title)}</span></nav><div class="product-detail${p.handle==="apfelbalsamico"?" product-detail--apfelbalsamico":isGiftBasket(p.handle)?" product-detail--gift-basket":""}">${/s[üu]ssmost|apfelmost/i.test(p.title)?mostGallery(p,preferredVariant):productGallery(p,preferredVariant)}<div><p class="product-type">${escape(p.productType)}</p><h1>${escape(p.title)}</h1><p class="detail-price" data-price>${variantPrice(shown)}</p><p class="bt-product-availability" aria-live="polite"><span data-bt-stock>${isPurchasable(shown)?'Verfügbar':hasPrice(shown)?'Ausverkauft':'Preis folgt'}</span><span data-bt-pickup ${isPurchasable(shown)?'':'hidden'}>Versand in der Schweiz oder kostenlose Abholung.</span></p>${giftDetails(p,shown)}<div id="bestellen">${variantLinks(p,shown)}${buyForm(p,{detail:true,preferredVariant})}</div>${shortProductDescription(p)}${productReading(p)}<p class="checkout-note">${shippingDetails}</p></div></div></section>${/s[üu]ssmost|apfelmost/i.test(p.title)?imageFilm(p):''}`;}
export function contact(){
 const mailDraft=`mailto:${EMAIL}?subject=${encodeURIComponent('Anfrage an Biottos Lädeli')}`;
 const phoneIcon='<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M8 3H5a2 2 0 0 0-2 2c0 8.8 7.2 16 16 16a2 2 0 0 0 2-2v-3l-5-2-2 2a13 13 0 0 1-6-6l2-2Z"/></svg>';
 return `<section class="container page-content contact">
 <h1>Kontakt &amp; individuelle Geschenke</h1>
 <p>Hast du eine Frage zur Abholung, zu einem Geschenkharass oder zu Firmengeschenken?</p>
 <section class="contact-channels" aria-labelledby="ContactChannelHeading">
  <h2 id="ContactChannelHeading">Wie dürfen wir dir antworten?</h2>
  <div class="contact-channel-options">
   <details name="contact-channel">
    <summary>${icon('mail')}<span>E-Mail</span>${icon('chevron')}</summary>
    <div class="contact-channel-action">
     <p>Schreib uns in deiner E-Mail-App.</p>
     <a href="${mailDraft}">${EMAIL}</a>
    </div>
   </details>
   <details name="contact-channel">
    <summary>${phoneIcon}<span>Telefon</span>${icon('chevron')}</summary>
    <div class="contact-channel-action">
     <p>Ruf uns an und besprich deine Frage direkt mit uns.</p>
     <a href="tel:${PHONE}">${PHONE_DISPLAY}</a>
    </div>
   </details>
  </div>
 </section>
 <p><strong>Abholung:</strong> Hauptstrasse 90, 8357 Guntershausen (Maischhausen). Montag bis Samstag 08:00–21:00 Uhr, Sonntag geschlossen.</p>
 <section class="contact-faq" aria-labelledby="ContactFAQHeading"><h2 id="ContactFAQHeading">Häufige Fragen zu Abholung und Geschenken</h2><dl>${pickupFaq.map(({question,answer})=>`<dt>${escape(question)}</dt><dd>${escape(answer)}</dd>`).join('')}</dl></section>
 </section>`;
}
export function cookingService(){return `<section class="cooking-hero" aria-labelledby="CookingHeading"><div class="container cooking-hero-inner"><div class="cooking-hero-copy"><p class="cooking-eyebrow">KOCHSERVICE IM THURGAU · BIS 20 PERSONEN</p><h1 id="CookingHeading">Kochen mit Lucia<br>bei dir zu Hause</h1><p class="cooking-lead">Du feierst mit deinen Gästen – Lucia kümmert sich um den Rest: vom Wunschmenü und Einkauf bis zum Kochen, Servieren und Abwasch.</p><a class="button cooking-cta" href="#KochserviceAnfrage">Lucia unverbindlich anfragen ${icon('arrow')}</a><ul class="cooking-facts"><li>Private Anlässe</li><li>Menü nach Wunsch</li><li>Ganzer Kanton Thurgau</li></ul></div><figure class="cooking-portrait"><img src="/assets/lucia-kocht.jpg" width="1170" height="1463" alt="Lucia Zehnder als Köchin EFZ mit ihrer Abschlussurkunde" loading="eager" fetchpriority="high"><figcaption>Lucia Zehnder · Köchin EFZ</figcaption></figure></div></section><section class="container cooking-process" aria-labelledby="CookingProcessHeading"><p class="cooking-eyebrow">ENTSPANNT GASTGEBERIN SEIN</p><h2 id="CookingProcessHeading">Du geniesst den Anlass. Lucia übernimmt.</h2><ol class="cooking-steps"><li><span class="cooking-step-number">01</span><h3>Gemeinsam planen</h3><p>Ihr besprecht den Anlass und stellt ein Menü nach deinen Wünschen zusammen.</p></li><li><span class="cooking-step-number">02</span><h3>Einkauf organisieren</h3><p>Lucia plant den Einkauf und besorgt die Zutaten fürs Menü.</p></li><li><span class="cooking-step-number">03</span><h3>Bei dir zu Hause</h3><p>Lucia deckt den Tisch, kocht in deiner Küche und serviert das Essen.</p></li><li><span class="cooking-step-number">04</span><h3>Alles aufgeräumt</h3><p>Nach dem Essen übernimmt Lucia den Abwasch und räumt die Küche auf.</p></li></ol><p class="cooking-note">Für Geburtstage, Familienfeiern und andere private Anlässe mit bis zu 20 Personen im Kanton Thurgau.</p></section><section class="cooking-inspiration" aria-labelledby="CookingInspirationHeading"><div class="container cooking-inspiration-inner"><div class="bt-cooking-copy"><p class="cooking-eyebrow">FRISCH ZUBEREITET BEI DIR ZU HAUSE</p><h2 id="CookingInspirationHeading">Ein guter Anlass beginnt mit gutem Essen</h2><p>Lucia kocht nach deinen Wünschen – frisch angerichtet und direkt bei dir zu Hause.</p><a class="button cooking-inspiration-cta" href="#KochserviceAnfrage">Anlass mit Lucia planen ${icon('arrow')}</a></div><figure class="bt-cooking-food"><img src="/assets/lucia-menu-3.webp" width="1032" height="879" alt="Von Lucia angerichtetes Gericht mit Fenchel und Gemüse" loading="lazy" decoding="async"></figure></div></section><section class="cooking-christmas" aria-labelledby="ChristmasMenuHeading"><div class="container cooking-christmas-inner"><header class="cooking-christmas-heading"><p class="cooking-eyebrow">EIN FESTLICHES MENÜBEISPIEL</p><h2 id="ChristmasMenuHeading">Lucias Weihnachtsmenü</h2><p>Vier Gänge für einen besonderen Abend zu Hause. Lucia stimmt die Auswahl gemeinsam mit dir auf deinen Anlass ab.</p></header><ol class="cooking-course-grid"><li class="cooking-course"><figure class="cooking-course-photo"><img src="/assets/lucia-menu-5.webp" width="1032" height="820" alt="Feine Schaumsuppe mit knusprigem Gebäck" loading="lazy" decoding="async"></figure><div class="cooking-course-copy"><p class="cooking-course-label"><span>01</span> Vorspeise</p><h3>Feine Schaumsuppe</h3><p>Mit knusprigem Gebäck – ein stimmungsvoller Auftakt.</p></div></li><li class="cooking-course"><figure class="cooking-course-photo"><img src="/assets/lucia-menu-1.webp" width="907" height="1208" alt="Gebratenes Fischfilet mit Linsen und Gemüse" loading="lazy" decoding="async"></figure><div class="cooking-course-copy"><p class="cooking-course-label"><span>02</span> Zwischengang</p><h3>Gebratenes Fischfilet</h3><p>Mit Linsen, Gemüse und feiner Sauce.</p></div></li><li class="cooking-course cooking-course-main"><figure class="cooking-course-photo"><img src="/assets/lucia-menu-9.jpg" width="1530" height="2040" alt="Filet im Teig, serviert mit Gemüse und essbaren Blüten" loading="lazy" decoding="async"></figure><div class="cooking-course-copy"><p class="cooking-course-label"><span>03</span> Hauptgang</p><h3>Filet im Teig</h3><p>Serviert mit Gemüse und essbaren Blüten.</p></div></li><li class="cooking-course"><figure class="cooking-course-photo"><img src="/assets/lucia-menu-7.webp" width="1220" height="1179" alt="Dessert von Lucia mit feinem Gebäck" loading="lazy" decoding="async"></figure><div class="cooking-course-copy"><p class="cooking-course-label"><span>04</span> Dessert</p><h3>Fruchtiger Abschluss</h3><p>Mit Glace und feinem Dessertgebäck.</p></div></li></ol><aside class="cooking-vegetarian"><figure><img src="/assets/lucia-menu-10.jpg" width="1530" height="2040" alt="Saisonales Ofengemüse als vegetarische Menüvariante" loading="lazy" decoding="async"></figure><div><p class="cooking-vegetarian-label">VEGETARISCHE VARIANTE</p><h3>Saisonales Ofengemüse</h3><p>Eine fleischfreie Alternative zum Filet im Teig.</p></div></aside><a class="button cooking-christmas-cta" href="#KochserviceAnfrage">Weihnachtsmenü mit Lucia besprechen <span aria-hidden="true">→</span></a></div></section><section class="container cooking-gallery" aria-labelledby="CookingGalleryHeading"><div class="cooking-gallery-heading"><p class="cooking-eyebrow">WEITERE MENÜEINDRÜCKE</p><h2 id="CookingGalleryHeading">Mehr aus Lucias Küche</h2><p>Diese Gerichte geben weitere Einblicke in Lucias Küche. Das Menü für deinen Anlass stellt ihr gemeinsam zusammen.</p></div><div class="cooking-menu-grid"><figure class="cooking-menu-card"><img class="cooking-menu-image" src="/assets/lucia-menu-2.webp" width="1053" height="1218" alt="Von Lucia angerichtetes Menü mit Fleisch und Gemüse" loading="lazy" decoding="async"></figure><figure class="cooking-menu-card"><img class="cooking-menu-image" src="/assets/lucia-menu-3.webp" width="1032" height="879" alt="Von Lucia angerichteter Teller mit Fleisch und Fenchel" loading="lazy" decoding="async"></figure><figure class="cooking-menu-card"><img class="cooking-menu-image" src="/assets/lucia-menu-4.webp" width="1077" height="1414" alt="Von Lucia angerichtetes Gericht mit Crevetten und Gemüse" loading="lazy" decoding="async"></figure><figure class="cooking-menu-card"><img class="cooking-menu-image" src="/assets/lucia-menu-6.webp" width="1220" height="1192" alt="Von Lucia angerichtetes Spargelgericht" loading="lazy" decoding="async"></figure></div></section><section class="cooking-contact" id="KochserviceAnfrage" aria-labelledby="CookingContactHeading"><div class="container cooking-contact-inner"><div><p class="cooking-eyebrow">DEIN ANLASS MIT LUCIA</p><h2 id="CookingContactHeading">Erzähl Lucia, was du planst</h2><p>Schick eine unverbindliche Anfrage mit Datum, Ort und Gästezahl. Menü, Wünsche und Details könnt ihr anschliessend persönlich besprechen.</p><p class="cooking-email">Oder schreib direkt an <a href="mailto:${EMAIL}">${EMAIL}</a></p></div><form class="cooking-form" id="InquiryForm" data-subject="Kochservice-Anfrage für Lucia"><div class="cooking-form-grid"><div><label for="CookingName">Dein Name</label><input id="CookingName" name="name" autocomplete="name" required></div><div><label for="CookingEmail">Deine E-Mail-Adresse</label><input id="CookingEmail" name="email" type="email" autocomplete="email" required></div><div><label for="CookingDate">Datum des Anlasses</label><input id="CookingDate" name="date" type="date" required></div><div><label for="CookingLocation">Ort im Thurgau</label><input id="CookingLocation" name="location" autocomplete="address-level2" required></div><div><label for="CookingGuests">Anzahl Gäste (bis 20)</label><input id="CookingGuests" name="guests" type="number" min="1" max="20" step="1" required></div><div><label for="CookingOccasion">Anlass</label><select id="CookingOccasion" name="occasion" required><option value="" selected disabled>Bitte auswählen</option><option>Privates Essen</option><option>Geburtstag</option><option>Familienfeier</option><option>Anderer privater Anlass</option></select></div><div class="cooking-form-wide"><label for="CookingMenu">Menüwünsche, Allergien oder weitere Angaben</label><textarea id="CookingMenu" name="message" rows="5" placeholder="Erzähl Lucia von deinen Menüwünschen und dem Anlass." required></textarea></div></div><button class="button" type="submit">Anfrage per E-Mail vorbereiten ${icon('arrow')}</button><p class="cooking-form-note">Dein E-Mail-Programm öffnet sich mit den Angaben. Die Anfrage wird erst gesendet, wenn du dort auf „Senden“ klickst.</p></form></div></section>`;}
export function about(){return `<section class="container page-content bt-about" aria-labelledby="BtAboutTitle">
 <div class="bt-about-copy"><p class="bt-about-kicker">MAISCHHAUSEN · THURGAU</p><h1 id="BtAboutTitle">Über Biottos Lädeli</h1>
 <p>Wir sind die Familie Zehnder. In Maischhausen bei Aadorf stellen wir unseren <a href="/apfelessig-apfelbalsamico">Apfelessig und Apfelbalsamico</a> her.</p>
 <p>33 Thurgauer Apfelsorten bilden die Grundlage unseres Apfelbalsamicos.</p>
 <div class="bt-about-actions"><a class="button" href="/sortiment">Unser Sortiment entdecken</a><a href="/presse">Bekannt aus der Zeitung ${icon('arrow')}</a></div></div>
 <figure class="bt-about-portrait"><img src="/assets/biottos-josef-apfel-720.webp" srcset="/assets/biottos-josef-apfel-720.webp 720w, /assets/biottos-josef-apfel-1200.webp 1200w" sizes="(min-width: 780px) min(55vw, 620px), calc(100vw - 36px)" width="1200" height="773" alt="Josef Ignaz Zehnder mit einem Apfel und einer Flasche Apfelbalsamico" loading="eager" fetchpriority="high" decoding="async"><figcaption>Josef Ignaz Zehnder · Biottos Lädeli</figcaption></figure>
 </section>`;}
export function cartPage(){return '<section class="container page-content cart-page"><h1>Dein Warenkorb</h1><div data-cart-page-content aria-live="polite"><p>Warenkorb wird geladen.</p><noscript>Bitte aktiviere JavaScript für den Warenkorb. Du kannst auch <a href="https://biottoslaedeli.myshopify.com/collections/all">direkt im Onlineshop bestellen</a>.</noscript></div><p data-cart-page-error role="alert"></p></section>';}
export function legal(shop,handle){
 const pair=Object.entries(policyNames).find(([,v])=>v[0]===handle);
 if(!pair||!shop?.[pair[0]]?.body)return null;
 const policy=shop[pair[0]];
 const body=policy.body.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/\son\w+\s*=\s*("[^"]*"|'[^']*')/gi,'');
 const cartInfo=handle==='datenschutz'?'<h2>Warenkorb auf biottoslaedeli.ch</h2><p>Für den Warenkorb kann dein Browser die gewählten Produktvarianten und Mengen bis zu zehn Tage speichern. Im Ausweichbetrieb bleibt eine freiwillige Grusskarte bis zum Schliessen des Tabs im Sitzungsspeicher. Beim Öffnen der Kasse werden deine Auswahl und gegebenenfalls die Grusskarte an Shopify zur Bestellabwicklung übergeben. Du kannst die Auswahl im Warenkorb oder über die Website-Daten im Browser löschen.</p>':'';
 return {title:policy.title,content:`<section class="container page-content editorial"><h1>${escape(policy.title)}</h1><div class="rte">${body}${cartInfo}</div></section>`};
}

export function gardenService(){return `<section class="garden-hero"><div class="container garden-hero-inner"><div><p class="garden-eyebrow">OTTO · GELERNTER BAUMSCHULIST</p><h1>Garten &amp; Obstbäume<br>mit Otto</h1><p class="garden-lead">40 Jahre Erfahrung, die man im Garten sieht.</p><p class="garden-intro">Ob Obstbaumschnitt, die passende Sorte oder eine Veredelung: Otto hilft dir mit Fachwissen und praktischem Können.</p><a class="button garden-call" href="tel:+41799350064">Otto anrufen <span aria-hidden="true">↗</span></a><p class="garden-phone">079 935 00 64 · Direkt mit Otto besprechen</p></div><figure class="garden-portrait"><img src="/assets/otto-arbeitet.jpeg" width="900" height="1600" alt="Otto bei seinen Tomatenpflanzen im Gewächshaus" loading="eager" decoding="async"><figcaption><strong>Otto</strong><span>Gelernter Baumschulist · 40 Jahre Erfahrung</span></figcaption></figure></div></section><section class="garden-impressions" aria-labelledby="GardenImpressions"><div class="container garden-impressions-inner"><div class="garden-impressions-heading"><p class="garden-eyebrow">EINBLICK IN OTTOS ARBEIT</p><h2 id="GardenImpressions">Mit Erfahrung für Obst und Gemüse</h2><p>Seit 40 Jahren begleitet Otto Pflanzen vom ersten Setzling bis zur reichen Ernte.</p></div><div class="garden-photo-grid"><figure class="garden-photo-card garden-photo-apples"><img src="/assets/garden-aepfel.jpg" width="4032" height="3024" alt="Rote und gelbe Äpfel in Holzkisten auf einem Wägeli" loading="lazy" decoding="async"><figcaption><span class="garden-photo-kicker">OBST &amp; SORTENVIELFALT</span><h3>Der passende Apfelbaum</h3><p>Viele Sorten, unterschiedliche Eigenschaften. Otto hilft dir, die passende Sorte für deinen Garten zu finden.</p><a href="#GardenServices">Zur Obstbaum-Beratung ${icon('arrow')}</a></figcaption></figure><figure class="garden-photo-card garden-photo-seedlings"><img src="/assets/garden-setzlinge.jpg" width="1080" height="1254" alt="Junge grüne Salatsetzlinge mit Erdballen" loading="lazy" decoding="async"><figcaption><span class="garden-photo-kicker">JUNGE PFLANZEN</span><h3>Hier beginnt das Wachstum</h3><p>Auch bei Fragen zu jungen Pflanzen und Gemüse bringt Otto sein Wissen als gelernter Baumschulist ein.</p><a href="tel:+41799350064">Mit Otto besprechen ${icon('arrow')}</a></figcaption></figure><figure class="garden-photo-card garden-photo-salads"><img src="/assets/garden-salate.jpg" width="1080" height="795" alt="Grüne Salatköpfe in zwei Reihen neben einem Weg im Tunnel" loading="lazy" decoding="async"><figcaption><span class="garden-photo-kicker">GEMÜSEANBAU</span><h3>Grün, das Freude macht</h3><p>Salate im Tunnel: ein Einblick in die Gemüsewelt. Otto ist dein Ansprechpartner für Fragen zu Früchten und Gemüse.</p><a href="tel:+41799350064">Otto anrufen ${icon('arrow')}</a></figcaption></figure></div></div></section><section class="container garden-services" aria-labelledby="GardenServices"><p class="garden-eyebrow">SO KANN OTTO DIR HELFEN</p><h2 id="GardenServices">Was braucht dein Garten?</h2><div class="garden-grid"><article><span class="garden-number" aria-hidden="true">01</span><h3>Obstbäume schneiden</h3><p>Otto schneidet Obstbäume fachgerecht und zeigt dir, worauf es für einen gesunden und ertragreichen Baum ankommt.</p><a href="tel:+41799350064">Baumschnitt besprechen ${icon('arrow')}</a></article><article><span class="garden-number" aria-hidden="true">02</span><h3>Den passenden Baum finden</h3><p>Du suchst einen robusten Apfelbaum? Otto berät dich, welche Sorte zu deinem Standort, deinen Wünschen und deinem Garten passt.</p><a href="tel:+41799350064">Sortenberatung besprechen ${icon('arrow')}</a></article><article><span class="garden-number" aria-hidden="true">03</span><h3>Obstbäume veredeln</h3><p>Mehr Vielfalt auf einem Baum: Otto veredelt Obstbäume. Bei passenden Bäumen sind bis zu 12 verschiedene Apfelsorten auf einem Baum möglich.</p><a href="tel:+41799350064">Veredelung besprechen ${icon('arrow')}</a></article></div></section><section class="container garden-tomatoes" aria-labelledby="GardenTomatoes"><div><p class="garden-eyebrow">OTTOS TOMATENWELT</p><h2 id="GardenTomatoes">Eine Leidenschaft.<br>Viele Sorten.</h2></div><div><p>Tomaten sind Ottos Spezialität. Je nach Jahr kultiviert er bis zu <strong>35 verschiedene Sorten</strong> – von kleinen Cherrytomaten über unterschiedlichste Formen und Farben bis zu Pelati und Berner Rose.</p><p>Auch bei Fragen zu Früchten und Gemüse kannst du dich direkt an Otto wenden.</p></div></section><section class="container garden-contact" aria-labelledby="GardenContact"><div><p class="garden-eyebrow">PERSÖNLICH &amp; UNKOMPLIZIERT</p><h2 id="GardenContact">Was hast du vor?</h2><p>Ruf Otto an und erzähl ihm, wobei du Unterstützung brauchst. Die nächsten Schritte besprecht ihr direkt miteinander.</p></div><div class="garden-contact-action"><a class="button garden-call" href="tel:+41799350064">Otto anrufen <span aria-hidden="true">↗</span></a><a class="garden-contact-number" href="tel:+41799350064">079 935 00 64</a></div></section>`;}

function productReading(product){
 const mapping={apfelbalsamico:['apfelbalsamico-fuenf-ideen','apfelessig-oder-apfelbalsamico'],apfelessig:['apfelessig-oder-apfelbalsamico'],birnel:['birnel-vier-einfache-ideen'],'birnen-balsamico':['mitbringsel-aus-dem-thurgau'],'balsamico-duo':['mitbringsel-aus-dem-thurgau']};
 const links=articles.filter(a=>(mapping[product.handle]||[]).includes(a.handle));
 if(!links.length)return '';
 const isAppleBalsamic=product.handle==='apfelbalsamico';
 return `<aside class="rte"><h2>${isAppleBalsamic?'Herkunft und Küchenideen':'Ideen zu diesem Produkt'}</h2>
 ${isAppleBalsamic?`<p>33 Thurgauer Apfelsorten bilden die Grundlage. <a href="${appleBalsamicStoryPath}">Was in unserem Balsamico wirklich steckt</a></p>`:''}
 <ul>${links.map(a=>`<li><a href="${articleUrl(a)}">${escape(a.title)}</a></li>`).join('')}</ul></aside>`;
}
export function corporateGifts(){return `<section class="container page-content editorial"><p class="journal-kicker">FÜR MITARBEITENDE, KUNDEN UND GESCHÄFTSPARTNER</p><h1>Firmengeschenke aus dem Thurgau</h1><p>Ein Dankeschön zum Jahresabschluss, ein Geschenk zum Jubiläum oder eine Aufmerksamkeit nach einem gemeinsamen Projekt: Bei Biottos Lädeli kannst du regionale Spezialitäten als Geschenk auswählen und individuelle Zusammenstellungen anfragen.</p><h2>Was passt zu deinem Anlass?</h2><p>Unsere <a href="/geschenkkoerbe">Geschenkharassen und Geschenksets</a> geben dir einen ersten Überblick. Die jeweiligen Produktseiten zeigen die aktuellen Inhalte, Varianten und Preise. Mit dem <a href="/geschenk-konfigurator">Geschenkkonfigurator</a> kannst du eine eigene Auswahl zusammenstellen.</p><h2>Eine Anfrage, die wir konkret beantworten können</h2><p>Nenne uns die gewünschte Anzahl, dein Budget pro Geschenk und den Termin. Erzähle uns auch, ob du bestimmte Produkte oder eine Grusskarte im Sinn hast. Verfügbarkeit, Verpackung und Vorlaufzeit klären wir passend zu deiner Anfrage; es gibt hier keine pauschale Lieferzusage.</p><h2>Abholung in Guntershausen bei Aadorf</h2><p>Unser Lädeli liegt an der Hauptstrasse 90, 8357 Guntershausen (Maischhausen), im Thurgau. Die Website bietet Abholung vor Ort. Einen Termin für grössere Geschenkbestellungen vereinbaren wir persönlich.</p><p><a class="button" href="/kontakt">Firmengeschenke anfragen</a></p><p>Telefon: <a href="tel:+41523653658">052 365 36 58</a> · E-Mail: <a href="mailto:biottoslaedeli@gmail.com">biottoslaedeli@gmail.com</a></p><h2>Noch auf der Suche nach einer Idee?</h2><p>In unserem Journal findest du <a href="/blogs/aus-dem-laedeli/mitbringsel-aus-dem-thurgau">Geschenkideen aus dem Thurgau</a> und Anregungen zur Verwendung unserer Produkte.</p></section>`;}
