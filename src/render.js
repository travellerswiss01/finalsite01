import {engraving, explore} from './engravings.js';
import {profile} from './academy/studio.js';
import {genuss} from './genuss.js';
import {productCard,hostedBasketOrder} from './product-card.js';
import {cardPhoto,escape,money,image,icon,productUrl,variantPrice,variantPhoto,buyForm} from './catalog-ui.js';
export {escape,money,image,icon,productUrl,lowestPrice,variantPrice,productPrice,buyForm,cartProductImage} from './catalog-ui.js';
import {BUSINESS_PATH, PRESS_PATH, VINEGAR_GUIDES, pressReports} from './discovery-pages.js';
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
export const json=value=>JSON.stringify(value).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026');
const subtitles={'chli-fii':'3 Fläschchen à 250 ml','fein-guet':'5 Spezialitäten','gross-guet':'7 Spezialitäten'};
const vinegarLineupItems=[
 ['Apfelbalsamico · 100 ml','https://cdn.shopify.com/s/files/1/0967/9559/0922/files/1000007749.png?v=1792606864','apfelbalsamico'],
 ['Apfelessig · 100 ml','https://cdn.shopify.com/s/files/1/0967/9559/0922/files/rn-image_picker_lib_temp_ff2a8155-abdd-460b-845d-4b608fc97d57.png?v=1791927478','apfelessig'],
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
 const lineup=vinegarLineupItems.map(([, ,handle])=>products.find(p=>p.handle===handle));
 if(lineup.every(p=>p?.variants?.length&&p.variants.some(v=>v.price))){
  return `<div class="pc-grid pc-trio" aria-label="Drei Essig- und Balsamicosorten">${lineup.map(p=>card(p,{heading:3,context:'essig',labelled:true,compact:true,
   preferred:p.variants.find(v=>isPurchasable(v)&&key(v.title)==='100ml')?.id})).join('')}</div>`;
 }
 return `<div class="vinegar-lineup" aria-label="Drei Essig- und Balsamicosorten">${vinegarTiles(products)}</div>`;
}

const key=value=>String(value||'').replace(/\s+/g,'').toLowerCase();
export function articlePurchase(items=[],products=[]) {
 if(!items.length)return '';
 const cards=items.map(({handle,size,title})=>{
  const product=products.find(p=>p.handle===handle);
  const anchor='journal-buy-'+handle;
  const matches=product?.variants.filter(v=>!size||key(variantTitle(product,v))===key(size));
  if(!matches?.length||(size&&matches.length!==1)){
   // Never substitute another size on an editorial recommendation.
   return `<a id="${escape(anchor)}" class="pc-unavailable" href="${productUrl({handle})}">${escape(product?.title||title||handle)} ansehen</a>`;
  }
  return card({...product,variants:matches},{context:'journal',anchor,heading:3});
 }).join('');
 return `<section class="journal-buy" aria-labelledby="JournalBuy"><h2 id="JournalBuy">Direkt aus dem Lädeli bestellen</h2><div class="pc-grid">${cards}</div></section>`;
}
export function card(product,{featured=false,details,copy,...opts}={}){
 return productCard(product,{...opts,copy:copy||(featured?subtitles[product.handle]:''),
  details:details??(product?.variants?.length?giftDetails(product):'')});
}
function nav(path,mobile=false){
 const link=(url,label,cls='')=>{
  const current=path===url?'page':url!=='/'&&path.startsWith(url+'/')?'location':'';
  return `<li><a href="${url}"${cls?' class="'+cls+'"':''}${current?' aria-current="'+current+'"':''}>${label}</a></li>`;
 };
 const categories=['Säfte','Essig & Balsamico','Spezialitäten','Dörrfrüchte','Backwaren'];
 const catalog=link('/saisonales','Saisonales')+categories.map(name=>link(name==='Essig & Balsamico'?'/essig-balsamico':'/sortiment?kategorie='+encodeURIComponent(name),escape(name))).join('');
 const farm=link('/garten','Garten')+link(BLOG_PATH,'Aus dem Lädeli');
 const group=(label,items)=>mobile
  ? `<li><details name="mobile-sections"><summary>${label} ${icon('chevron')}</summary><ul>${items}</ul></details></li>`
  : `<li><details class="nav-dropdown" name="desktop-sections"><summary>${label} ${icon('chevron')}</summary><ul class="dropdown">${items}</ul></details></li>`;
 const academy=[['','Übersicht'],['/manufaktur','Manufaktur'],['/magazin','Magazin'],['/weltkarte','Weltkarte'],
  ['/essigfinder','Essigfinder'],['/geschmacksatlas','Geschmacksatlas'],['/degustationsbuch','Degustationsbuch'],
  ['/lexikon','Lexikon'],['/manufakturen','Internationale Manufakturen']];
 const items=`
   ${group('Sortiment',link('/sortiment','Shop – alle Produkte')+link('/produkte/apfelbalsamico','Apfelbalsamico')+catalog)}
   ${group('Geschenke',link('/geschenkkoerbe','Geschenkkörbe &amp; Duos')+link('/geschenk-konfigurator','Geschenk gestalten')+link('/firmengeschenke','Firmengeschenke')+link('/firmengeschenke-thurgau','Geschenke nach Budget'))}
   ${group('Genusswelt',link('/pages/genusswelt','Käse und Balsamico')+link('/#genusswelt','Aus unserer Küche')+academy.map(([suffix,label])=>link('/essigakademie'+suffix,suffix?label:'Essigakademie')).join(''))}
   ${group('Unser Hof',link('/ueber-uns','Über uns')+link('/sortenbuch','Sortenbuch')+link('/genussreise-maischhausen','Hofbesuch mit Degustation')+link('/kochservice','Kochservice')+farm+link('/kontakt','Kontakt'))}
   ${link(BUSINESS_PATH,'Für Unternehmen')}
 `;
 return mobile?`<nav aria-label="Hauptmenü"><ul>${items}</ul></nav>`:`<ul class="nav-list">${items}</ul>`;
}
function mobileMenu(path,account){
 return `<details class="mobile-nav"><summary aria-label="Hauptmenü">☰</summary>
  <div class="bt-menu">
   <div class="bt-menu-head">
    <a href="/" aria-label="Biottos Lädeli – Startseite"><img src="/assets/logo-740.webp" width="740" height="296" alt="Biottos Lädeli" loading="lazy"></a>
    <button type="button" data-nav-close aria-label="Menü schliessen">${icon('close')}</button>
   </div>
   <form class="bt-menu-search" role="search" action="/suche" method="get">
    <button type="submit" aria-label="Suche starten">${icon('search')}</button>
    <input type="search" name="q" aria-label="Produkte suchen" placeholder="Produkte suchen" enterkeyhint="search">
   </form>
   ${nav(path,true)}
   <div class="bt-menu-actions">
    <a href="${account.login}" ${accountTarget} aria-label="Mein Konto (neues Fenster oder Tab)">${personIcon}Mein Konto</a>
    <a href="https://biottoslaedeli.myshopify.com/cart" data-cart-open aria-haspopup="dialog" aria-controls="CartDrawer">${icon('cart')}Warenkorb<span data-cart-count hidden>0</span></a>
   </div>
  </div>
 </details>`;
}
// Shopify hosts sign-in and all personal data. Keep this public URL free of session parameters.
const accountBase='https://shopify.com/96795590922/account';
function accountLinks(language){
 const locale=language==='en'?'en':'de';
 const link=path=>escape(accountBase+path+'?locale='+locale+'&region_country=CH');
 return {login:link(''),orders:link('/orders'),profile:link('/profile')};
}
const accountTarget='data-account-window target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer"';
const personIcon='<svg class="icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="7.25" r="4"/><path d="M4 21v-1a8 6 0 0 1 16 0v1Z"/></svg>';
function accountSheet(account){
 return `<dialog class="account-sheet" id="AccountSheet" aria-labelledby="AccountHeading" aria-describedby="AccountInfo" data-nosnippet>
  <div class="account-title">
   <img class="account-logo" src="/assets/logo-420.webp" width="420" height="168" alt="Biottos Lädeli" loading="lazy">
   <button class="icon-link" type="button" aria-label="Kundenkonto schliessen" data-account-close>${icon('close')}</button>
  </div>
  <h2 id="AccountHeading">Mein Kundenkonto</h2>
  <p id="AccountInfo">Dein Konto öffnet sich in einem neuen Fenster oder Tab. Gib dort deine E-Mail-Adresse ein. Du erhältst einen Code und brauchst kein Passwort.</p>
  <a class="account-continue" href="${account.login}" ${accountTarget}>${icon('mail')}Anmelden oder Konto erstellen ${icon('arrow')}</a>
  <nav aria-label="Kundenkonto">
   <a href="${account.orders}" ${accountTarget}>
    <svg class="icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.6">
     <path d="m3 7 9-4.5L21 7v10l-9 4.5L3 17zM3 7l9 4.5L21 7M12 11.5v10M7.5 4.75l9 4.5v4"/>
    </svg>Bestellungen</a>
   <a href="${account.profile}" ${accountTarget}>${personIcon}Profil</a>
  </nav>
 </dialog>`;
}
function announcement(path){
 if(path==='/')return `<div class="announcement" data-nosnippet><span class="home-delivery">
  <svg viewBox="0 0 28 21" width="21" height="18" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.55" aria-hidden="true"><path d="M3 4V2h14.6v13H9.5m-5.3 0H3v-3m15-6.5h4.4l4 5V15H25m-5 0h-2.4M1 6.6h7M.5 9.5h5"/><circle cx="7" cy="15.7" r="2.5"/><circle cx="22.3" cy="15.7" r="2.5"/></svg>
  ${freeShippingBanner}</span></div>`;
 return `<div class="announcement">
  <div class="shop-notices" role="group" aria-label="Hinweise zum Einkauf">
   <button type="button" hidden data-notice-prev aria-label="Vorheriger Hinweis">${icon('chevron')}</button>
   <div data-notices>
    <span>${freeShippingBanner}</span>
    <span hidden>Apfelbalsamico aus 33 Thurgauer Apfelsorten</span>
    <span hidden>Abholung in Guntershausen</span>
    <span hidden>Geschenke für Firmen und Privatkunden</span>
   </div>
   <button type="button" hidden data-notice-next aria-label="Nächster Hinweis">${icon('chevron')}</button>
   <button type="button" hidden data-notice-toggle aria-label="Hinweise pausieren">
    <svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M5 3h3v14H5zM12 3h3v14h-3z"/><path d="M5 3l12 7-12 7z"/></svg>
   </button>
  </div>
 </div>`;
}
const routeToShop='https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent('Hauptstrasse 90, 8357 Guntershausen bei Aadorf, Schweiz');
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
 if(['apfelessig','apfelbalsamico','birnen-balsamico'].includes(product.handle)){
  details.manufacturer={'@type':'Organization','@id':origin+'/#organization',name:BRAND};
 }
 const priced=product.variants.filter(hasPrice);
 const offers=priced.map(variant=>({
  '@type':'Offer',
  seller:{'@type':'Organization','@id':origin+'/#organization',name:BRAND,url:origin+'/'},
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
    brand:product.vendor?.trim()===BRAND?{'@type':'Brand','@id':origin+'/#brand',name:BRAND}:undefined,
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
  ...(path==='/essigakademie'?['<script type="module" src="/assets/academy-studio.js?v=kurs1"></script><link rel="stylesheet" href="/assets/gaerprotokoll.css?v=1"><script type="module" src="/assets/gaerprotokoll.js?v=1"></script>']:[]),
  '<link rel="stylesheet" href="/assets/academy.css?v=kurs1">',
  ...(path==='/essigakademie/weltkarte'?['<link rel="stylesheet" href="/assets/academy-map.css?v=2">','<script type="module" src="/assets/academy-map.js?v=2"></script>']:[]),
  ...(path==='/essigakademie/degustationsbuch'?['<script type="module" src="/assets/academy-diary.js?v=1"></script>']:[]),
 ].join(''):'';

 const account=accountLinks(language);
 const pageTitle=title.includes(BRAND)||title.length>60?title:`${title} | ${BRAND}`;
 const productData=product?productStructuredData(product,canonical,origin):null;
 const fallbackImage=status===200&&path==='/geschenkkoerbe'?'/assets/thurgauer-choerbli-920.webp':
  status===200&&['/kontakt','/genussreise-maischhausen'].includes(path)?'/assets/presse-josef-zwei-flaschen.jpg':'/assets/hero.jpg';
 const imageUrl=article?.image?.url||product?.featuredImage?.url||origin+fallbackImage;
 const alternateLinks=Object.entries(alternates||{}).map(([code,route])=>'<link rel="alternate" hreflang="'+escape(code)+'" href="'+escape(origin+route)+'">').join('');
 const structuredData=[];
 if(status===200){
  if(path==='/'||path==='/kontakt')structuredData.push({'@context':'https://schema.org','@type':'Store','@id':origin+'/#store',name:BRAND,url:origin+'/',email:EMAIL,telephone:PHONE,hasMap:routeToShop,image:origin+'/assets/presse-josef-zwei-flaschen.jpg',mainEntityOfPage:origin+'/kontakt',parentOrganization:{'@id':origin+'/#organization'},description:'Lädeli in Maischhausen (Gemeinde Aadorf, Thurgau) mit regionalen Spezialitäten, Geschenkkörben und Abholung von Onlinebestellungen.',address:{'@type':'PostalAddress',streetAddress:'Hauptstrasse 90',postalCode:'8357',addressLocality:'Guntershausen',addressRegion:'Thurgau',addressCountry:'CH'},makesOffer:{
   '@type':'Offer',
   itemOffered:{
    '@type':'Service','@id':origin+'/kontakt#abholung',name:'Abholung nach Bestätigung',url:origin+'/kontakt#anfahrt',
    provider:{'@id':origin+'/#store'},
    hoursAvailable:[{'@type':'OpeningHoursSpecification',dayOfWeek:['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],opens:'08:00',closes:'21:00'}]
   }
  }});
  if(path==='/')structuredData.push({'@context':'https://schema.org','@type':'Organization','@id':origin+'/#organization',name:BRAND,brand:{'@type':'Brand','@id':origin+'/#brand',name:BRAND},url:origin+'/',email:EMAIL,telephone:PHONE,logo:origin+'/assets/biottos-apfel-512.png',sameAs:['https://www.instagram.com/biottoslaedeli.ch/','https://www.youtube.com/@biottosladeli']},{'@context':'https://schema.org','@type':'WebSite','@id':origin+'/#website',publisher:{'@id':origin+'/#organization',name:BRAND},name:BRAND,alternateName:'biottoslaedeli.ch',url:origin+'/',inLanguage:['de-CH','en']});
  if(path==='/kontakt')structuredData.push({'@context':'https://schema.org','@type':'FAQPage','@id':canonical+'#fragen',about:{'@id':origin+'/#store'},mainEntity:pickupFaq.map(({question,answer})=>({'@type':'Question',name:question,acceptedAnswer:{'@type':'Answer',text:answer}}))});
  if(article)structuredData.push({'@context':'https://schema.org','@type':'BlogPosting',headline:article.title,datePublished:article.publishedAt,author:{'@type':'Organization','@id':origin+'/#organization',name:BRAND},publisher:{'@type':'Organization','@id':origin+'/#organization',name:BRAND},mainEntityOfPage:canonical,image:article.image?.url});
  if(productData)structuredData.push(productData,{'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Sortiment',item:origin+'/sortiment'},{'@type':'ListItem',position:2,name:product.title,item:canonical}]});
 }

 return `<!doctype html><html lang="${escape(language)}"><head><meta charset="utf-8"><link rel="icon" type="image/png" sizes="96x96" href="/assets/biottos-apfel-96.png"><link rel="icon" type="image/svg+xml" sizes="any" href="/assets/biottos-apfel.svg"><link rel="apple-touch-icon" sizes="180x180" href="/assets/biottos-apfel-180.png"><link rel="manifest" href="/assets/biottos.webmanifest"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(pageTitle)}</title><meta name="description" content="${escape(description)}"><link rel="canonical" href="${escape(canonical)}">${alternateLinks}${status!==200||noindex||['/suche','/warenkorb'].includes(path)?'<meta name="robots" content="noindex">':''}<meta property="og:title" content="${escape(pageTitle)}"><meta property="og:site_name" content="${BRAND}"><meta property="og:locale" content="${language==='en'?'en_GB':'de_CH'}"><meta property="og:description" content="${escape(description)}"><meta property="og:type" content="${article?'article':product?'product':'website'}"><meta property="og:url" content="${escape(canonical)}"><meta property="og:image" content="${escape(imageUrl)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escape(pageTitle)}"><meta name="twitter:description" content="${escape(description)}"><meta name="twitter:image" content="${escape(imageUrl)}"><meta name="theme-color" content="#002d1d"><link rel="stylesheet" href="/assets/base.css"><link rel="stylesheet" href="/assets/journal.css?v=kaese-2212b"><link rel="stylesheet" href="/assets/sections.css?v=biottos-b1"><link rel="stylesheet" href="/assets/site.css?v=biottos-b1">${path==='/ueber-uns'?'<link rel="stylesheet" href="/assets/about-portrait.css">':''}<link rel="stylesheet" href="/assets/cart.css?v=3">${path==='/sortenbuch'?'<script type="module" src="/assets/sortenbuch.js?v=2212"></script>':''}<script type="module" src="/assets/languages.js?v=20261231-local"></script><script src="/assets/app.js?v=languages-1" type="module"></script><link rel="stylesheet" href="/assets/imagefilm.css?v=biottos-b1"><script src="/assets/imagefilm.js?v=hofkino-20261211" type="module"></script><link rel="stylesheet" href="/assets/most-gallery.css?v=capacity-3"><script src="/assets/most-gallery.js?v=capacity-3" type="module"></script><link rel="stylesheet" href="/assets/garden.css?v=garden-editorial-5">${path==='/'||path==='/geschenk-konfigurator'||path==='/geschenkkoerbe'||path.startsWith('/produkte/')?'<link rel="stylesheet" href="/assets/balsamico-visit.css?v=biottos-b1">':''}${path==='/'?'<link rel="stylesheet" href="/assets/discovery.css?v=biottos-b1"><script type="module" src="/assets/balsamico-visit.js?v=gift-lists-20261214"></script>':''}${academyAssets}<link rel="stylesheet" href="/assets/product-card.css?v=${path==='/sortenbuch'?'sorten-languages-1':'hof-languages-1'}">${structuredData.map(data=>`<script type="application/ld+json">${json(data)}</script>`).join('')}</head><body${language==='en'?' lang="de-CH"':''}><a class="skip-link" href="#MainContent">Zum Inhalt springen</a>${announcement(path)}<nav class="bt-languages" aria-label="Sprache · Langue · Lingua · Language" hidden><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.5" ry="10"/><path d="M2 12h20"/></svg><button type="button" lang="de" aria-label="Deutsch"><span>Deutsch</span><b>DE</b></button><button type="button" lang="fr" aria-label="Français"><span>Français</span><b>FR</b></button><button type="button" lang="it" aria-label="Italiano"><span>Italiano</span><b>IT</b></button><button type="button" lang="en" aria-label="English"><span>English</span><b>EN</b></button></nav><header class="header">${mobileMenu(path,account)}<a class="brand" href="/" aria-label="Biottos Lädeli – Startseite"><picture><source type="image/webp" srcset="/assets/logo-420.webp 420w, /assets/logo-740.webp 740w" sizes="(min-width: 1200px) 370px, (max-width: 399px) 45vw, 210px"><img class="bundled-logo" src="/assets/logo.png" width="740" height="296" alt="Biottoslädeli.ch" loading="eager" fetchpriority="high" decoding="async"></picture></a><nav class="desktop-nav" aria-label="Hauptmenü">${nav(path)}</nav><div class="header-actions"><a class="icon-link" href="/suche" aria-label="Produkte suchen">${icon('search')}</a><a class="icon-link account-link" href="${account.login}" ${accountTarget} aria-label="Mein Kundenkonto (neues Fenster oder Tab)" title="Mein Kundenkonto">${personIcon}</a><a class="shop-link" href="/sortiment"${path==='/sortiment'?' aria-current="page"':''}>Shop</a><a class="icon-link cart-link" href="https://biottoslaedeli.myshopify.com/cart" data-cart-open aria-haspopup="dialog" aria-controls="CartDrawer" aria-label="Warenkorb öffnen">${icon('cart')}<span class="cart-count" data-cart-count hidden>0</span></a></div></header>${accountSheet(account)}<main id="MainContent" tabindex="-1"${language==='en'?' lang="en"':''}>${content}${status===200?kitchenNotes(path):""}</main>${language==='en'||path==='/warenkorb'||status!==200?'':explore(path)}<footer class="footer container"><p>Biottos Lädeli · Hauptstrasse 90, 8357 Guntershausen (Maischhausen) · <a href="/kontakt#anfahrt">Abholung nach Bestätigung</a> · Mo–Sa 08:00–21:00 Uhr · Sonntag geschlossen</p><p>Telefon: <a href="tel:${PHONE}">${PHONE_DISPLAY}</a></p><nav aria-label="Footer"><ul><li><a href="/sortiment">Shop</a></li><li><a href="${account.login}" ${accountTarget} data-account-menu aria-controls="AccountSheet" aria-haspopup="dialog">Mein Kundenkonto</a></li><li><a href="${BUSINESS_PATH}">Für Firmen &amp; Gastronomie</a></li><li><a href="/essigakademie">Essigakademie</a></li><li><a href="/pages/genusswelt">Genusswelt</a></li><li><a href="/kochservice">Kochservice mit Lucia</a></li><li><a href="/geschenk-konfigurator">Geschenk konfigurieren</a></li><li><a href="${BLOG_PATH}">Aus dem Lädeli</a></li><li><a href="/kontakt">Kontakt</a></li><li><a href="${PRESS_PATH}">Presse</a></li><li><a href="${VINEGAR_GUIDES['de-CH']}">Apfelessig und Apfelbalsamico</a></li><li><a href="${VINEGAR_GUIDES.en}" hreflang="en" lang="en">English</a></li>${Object.entries(policyNames).filter(([k])=>shop?.[k]?.body).map(([k,[handle,label]])=>`<li><a href="/rechtliches/${handle}">${label}</a></li>`).join('')}</ul></nav><small>© ${new Date().getFullYear()} ${BRAND} · <a style="font-size:max(14px,.875rem);display:inline-block;padding-block:6px" href="/bildnachweise">Bildnachweise</a></small><p class="salisepp-footer-note"><small><a href="https://www.salisepp.ch/">Salisepp.ch</a> · Webseiten zum Selbstbearbeiten und virtuelle 360°-Rundgänge</small></p></footer><dialog id="CartDrawer" class="cart-drawer" aria-labelledby="CartTitle"><header class="drawer-header"><h2 id="CartTitle">Warenkorb</h2><button class="icon-link" type="button" data-cart-close aria-label="Warenkorb schliessen">${icon('close')}</button></header><div data-cart-content aria-live="polite"><p>Warenkorb wird geladen.</p></div><p data-cart-message role="status"></p><p id="CartError" role="alert"></p></dialog><div id="CartStatus" class="sr-only" role="status"></div><div class="cart-confirmation" data-cart-confirmation hidden><span aria-hidden="true" class="cart-confirmation-check">✓</span><span data-cart-confirmation-text></span><button type="button" data-cart-open aria-haspopup="dialog" aria-controls="CartDrawer">Ansehen</button></div><script type="application/json" id="site-data">${json({product:product||null})}</script></body></html>`;
}
export function imageFilm(product){return `<section class="imagefilm container" aria-labelledby="ImagefilmHeading"><div class="imagefilm-copy"><p class="imagefilm-eyebrow">BIOTTOS LÄDELI · THURGAU</p><h2 id="ImagefilmHeading">Vom Apfel zum Most</h2><p>In unserer Mosterei zeigen wir dir, wie aus Thurgauer Äpfeln Süssmost wird.</p><span class="imagefilm-duration">Hoffilm · 35 Sekunden</span></div><div class="imagefilm-media" data-imagefilm><video width="1920" height="1080" poster="/assets/hoffilm-most-poster.webp" preload="none" playsinline tabindex="-1" aria-label="Vom Apfel zum Most – Imagefilm von Biottos Lädeli" data-film-video data-src="/assets/imagefilm.mp4"><p><a href="/assets/imagefilm.mp4">Film direkt öffnen</a></p></video><button class="imagefilm-play" type="button" data-film-play aria-label="Film ansehen: Vom Apfel zum Most"><span class="imagefilm-play-circle" aria-hidden="true">▶</span></button><p class="imagefilm-error" data-film-error role="status" hidden>Der Film konnte nicht gestartet werden. <a href="/assets/imagefilm.mp4">Film direkt öffnen</a></p><noscript><p class="imagefilm-nojs"><a href="/assets/imagefilm.mp4">Film ansehen</a></p></noscript></div><div class="pc-film">${product?card(product,{context:'film',heading:3}):'<a class="button" href="/sortiment?kategorie=S%C3%A4fte">Süssmost entdecken</a>'}</div></section>`;}
function vinegarShowcase(products){
 return `<section class="bt-vinegar-home bt-vinegar-near-hero" id="essig-balsamico-entdecken" aria-labelledby="BtVinegarHeading"><div class="home-range"><h2 id="BtVinegarHeading">Essig &amp; Balsamico</h2><a href="/essig-balsamico">Alle ansehen ${icon('arrow')}</a></div><span class="mosti-mascot"><img src="/assets/mosti-domino.webp" width="420" height="432" alt="Mosti, unser Apfelmaskottchen" loading="lazy"></span>${vinegarLineup(products)}<button class="bt-degu-secondary" type="button" data-bt-labels aria-haspopup="dialog" hidden>Flaschen im Detail ansehen</button>
 <dialog class="vinegar-dialog" data-bt-label-dialog aria-labelledby="BtLabelsHeading"><div class="vinegar-dialog-header"><h2 id="BtLabelsHeading">Unsere Flaschen im Detail</h2><form method="dialog"><button aria-label="Ansicht schliessen" autofocus>${icon('close')}</button></form></div><div class="vinegar-detail-grid">${vinegarTiles(products,{detail:true})}</div></dialog></section>`;
}
const marketIsOpen=()=>Date.now()<Date.parse('2026-12-12T20:00:00+01:00');
function marketDetails(){
 return marketIsOpen()?'<section class="container bt-editorial-note" id="weihnachtsmarkt-aadorf" aria-labelledby="BtMarketTitle"><p class="bt-editorial-kicker">AADORF · STAND 17</p><h2 id="BtMarketTitle">Weihnachtsmarkt Aadorf</h2><p>Samstag, 12. Dezember · 12–20 Uhr · Hauptstrasse</p><a href="/sortiment">Unser Sortiment ansehen ↗</a></section>':'';
}
function tastingExperience(products){
 const balsamico=products.find(p=>p.handle==='apfelbalsamico');
 const small=balsamico?.variants?.find(v=>key(v.title)==='100ml'&&hasPrice(v));
 const bottle=(small&&galleryPictures(balsamico).find(img=>img.size==='100 ml'))||balsamico?.featuredImage;
 const balsamicoUrl=balsamico?productUrl(balsamico):'';
 const smallId=small?.id?.match(/\/(\d+)$/)?.[1];
 const orderUrl=smallId?balsamicoUrl+'?variant='+smallId:balsamicoUrl;
 const orderLabel=small&&!isPurchasable(small)?'Grössen ansehen':'Balsamico bestellen';
 const market=marketIsOpen()?'<aside aria-label="Weihnachtsmarkt Aadorf"><a class="bt-market bt-market-link" href="#weihnachtsmarkt-aadorf"><strong>Weihnachtsmarkt Aadorf</strong><span>12. Dezember · 12–20 Uhr · Stand 17, Hauptstrasse</span><span aria-hidden="true">↗</span></a></aside>':'';
 const subject=encodeURIComponent('Private Balsamico-Degustation – Anfrage');
 const template=encodeURIComponent('Guten Tag Biottos Lädeli\n\nIch interessiere mich für eine private Balsamico-Degustation.\n\nAnzahl Personen: \nWunschtermin: \n\nFreundliche Grüsse');
 const emailLink='mailto:'+EMAIL+'?subject='+subject+'&body='+template;
 return `${market}<section id="degustation" aria-labelledby="DegustationTitle">
 <div class="home-lead"><div class="home-copy">
 <p class="home-place">MAISCHHAUSEN TG</p>
 <h1 id="DegustationTitle">${balsamicoUrl?`<a class="bt-degu-title-link" href="${escape(balsamicoUrl)}">Apfelbalsamico</a>`:'Apfelbalsamico'}</h1>
 <p class="home-story">Aus 33 Thurgauer Apfelsorten.</p>
 ${small?`<p class="home-price">100 ml <span aria-hidden="true">·</span> <strong>${variantPrice(small)}</strong></p>`:''}
 ${balsamicoUrl?`<a class="home-order" href="${escape(orderUrl)}">${orderLabel} ${icon('arrow')}</a>`:''}
 <a class="bt-degu-request-link" href="#BtDegustationRequest">Degustation anfragen</a>
 </div>${bottle?`<a class="home-bottle" href="${escape(orderUrl)}" aria-label="Apfelbalsamico ansehen">${image(bottle,{title:'Öpfelbalsamico von Biottos Lädeli',loading:'eager',width:900,sizes:'(max-width: 500px) 90vw, (max-width: 900px) 400px, 520px'})}</a>`:''}</div>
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
</section>`;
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
 const cards=giftItems('thurgauer-choerbli').map(([name,handle,size])=>[
  name,displaySize(size),photo(handle,size,name),variantFor(handle,size)||{url:'/kontakt',inquiry:true}
 ]);
 const details=`<details class="bt-choerbli-contents"><summary>Inhalt ansehen</summary><ul class="bt-choerbli-items" aria-label="Inhalt des Thurgauer Chörblis">${cards.map(([name,amount,src,link])=>{
  const tile=`${src?'<div class="bt-choerbli-thumb">'+src+'</div>':''}<span><strong>${name}</strong>${amount?'<small>'+amount+'</small>':''}${link?'<span class="bt-choerbli-tile-action">'+(link.inquiry?'Anfragen':link.available?'Einzeln bestellen':'Produkt ansehen')+'</span>':''}</span>`;
  return link?`<li class="bt-choerbli-linked"><a class="bt-choerbli-tile${src?'':' bt-choerbli-tile--text'}" href="${escape(link.url)}">${tile}</a></li>`:`<li>${tile}</li>`;
 }).join('')}</ul></details>`;
 if(basket?.variants?.length){
  return `<section class="container pc-feature" id="thurgauer-choerbli">${card(basket,{context:'choerbli',
   copy:'Vier Spezialitäten aus dem Lädeli.',details,hosted:hostedBasketOrder(basket,'Chörbli in den Warenkorb')})}</section>`;
 }
 return `<section class="container bt-choerbli bt-season-gift" id="thurgauer-choerbli" aria-labelledby="BtChoerbliHeading">
 <figure class="bt-choerbli-main"><img src="${media}" srcset="${media} 520w, ${mediaLg} 920w" sizes="(min-width: 800px) 42vw, 92vw" width="520" height="693" loading="lazy" decoding="async" alt="Thurgauer Chörbli von Biottos Lädeli, mit Birnenweggen und goldenem Band"></figure>
 <div class="bt-choerbli-copy"><h2 id="BtChoerbliHeading">Thurgauer Chörbli</h2>
 <p class="bt-choerbli-intro">Vier Spezialitäten aus dem Lädeli.</p>
 ${details}<div class="bt-choerbli-actions">${hostedBasketOrder(basket,'Chörbli in den Warenkorb')}</div></div></section>`;
}
const featuredGiftBaskets=[
 {handle:'thurgauer-apfelharass',title:'Thurgauer Apfelharass',photo:'https://cdn.shopify.com/s/files/1/0967/9559/0922/files/thurgauer-apfelharass.jpg?v=1797018038',intro:'Vier Spezialitäten rund um den Thurgauer Apfel.',contents:[['Biottos Apfelsaft','sussmost'],['Öpfelessig','apfelessig','100ml'],['Öpfelbalsamico','apfelbalsamico','100ml'],['Gedörrte Zwetschgen','gedorrte-zwetschgen']]},
 {handle:'thurgauer-festtags-harass',title:'Thurgauer Festtags-Harass',photo:'https://cdn.shopify.com/s/files/1/0967/9559/0922/files/thurgauer-festtags-harass.jpg?v=1797018038',intro:'Vom Quittenpunsch bis zum Apfelbalsamico – fünf Spezialitäten fürs Fest.',contents:[['Quittenpunsch','quittenpunsch'],['Birnensaft'],['Birnel','birnel'],['Hausgemachte Brezeli','hausgemachte-brezeli'],['Apfelbalsamico','apfelbalsamico']]}
];
// Shopify set descriptions define the contents. Single-product sizes may differ.
function giftItems(handle,variant){
 if(handle==='thurgauer-choerbli') return [
  ['Thurgauer Birnenweggen','birnenweggen'],['Birä Balsamico','birnen-balsamico','100ml'],
  ['Tomatensauce','tomatensauce','250ml'],['Öpfelbalsamico','apfelbalsamico','100ml']
 ];
 if(handle==='birnen-duo') return [['Birnen-Balsamico','birnen-balsamico','100ml'],['Birnenessig',null,'100ml']];
 if(handle==='balsamico-duo'||handle==='apfel-duo'){
  const size=variant?.title.match(/^2\s*[×x]\s*(\d+)\s*ml$/i)?.[1];
  const amount=size?size+'ml':undefined;
  return [['Apfelbalsamico','apfelbalsamico',amount],handle==='apfel-duo'?['Apfelessig','apfelessig',amount]:['Birnen-Balsamico','birnen-balsamico',amount]];
 }
 return featuredGiftBaskets.find(item=>item.handle===handle)?.contents;
}
const displaySize=size=>size?.replace(/(\d)ml$/,'$1 ml')||'';
function giftDetails(product,selected,products=[]){
 if(!giftItems(product.handle))return '';
 const dynamic=['balsamico-duo','apfel-duo'].includes(product.handle);
 const variants=dynamic?product.variants:[undefined];
 const current=dynamic&&(selected||variants.find(isPurchasable)||variants[0]);
 const lists=variants.map(variant=>{
  const state=dynamic?` data-set-variant="${escape(variant.id.split('/').pop())}"${variant===current?'':' hidden'}`:'';
  const rows=giftItems(product.handle,variant).map(([name,handle,size])=>{
   const single=handle&&products.find(p=>p.handle===handle);
   const exact=size&&single?.variants?.find(v=>v.title.replace(/\s/g,'').toLowerCase()===size);
   const inquiry=!handle||(handle==='tomatensauce'&&!exact);
   const target=inquiry?'/kontakt':exact?productUrl(single)+'?variant='+encodeURIComponent(exact.id.split('/').pop()):'/produkte/'+handle;
   return `<li><a href="${escape(target)}">${escape(name)}${inquiry?' anfragen':''}</a>${size?`<span class="bt-set-size">${escape(displaySize(size))}</span>`:''}</li>`;
  });
  return `<ul class="bt-set-list" aria-label="Inhalt: ${escape(product.title)}"${state}>${rows.join('')}</ul>`;
 });
 return `<details class="bt-choerbli-contents"><summary>Inhalt ansehen</summary>${lists.join('')}</details>`;
}
const seasonalBasketHandles=new Set(['thurgauer-choerbli',...featuredGiftBaskets.map(item=>item.handle)]);
function seasonalGiftBaskets(products){
 return `<section class="container pc-grid pc-pair" id="weitere-harasse" aria-label="Weitere Thurgauer Geschenke">${featuredGiftBaskets.map(item=>{
  const product=products.find(p=>p.handle===item.handle);
  if(product?.variants?.length)return card(product,{anchor:item.handle,context:'harass',copy:item.intro,
    details:giftDetails(product,undefined,products), hosted:hostedBasketOrder(product,'In den Warenkorb')});
  return `<article class="bt-season-gift" id="${escape(item.handle)}"><figure>${image({url:item.photo,width:1536,height:2048},{title:item.title,width:600,sizes:'(min-width: 750px) 45vw, 90vw'})}</figure><div><h2>${escape(item.title)}</h2><p>${escape(item.intro)}</p>${giftDetails(item,undefined,products)}${hostedBasketOrder(product,'In den Warenkorb')}</div></article>`;
 }).join('')}</section>`;
}
function discoveryProduct(product,{id,idea}){
 return card(product,{context:'genusswelt-'+id,heading:3,copy:idea});
}
function advisor(products){
 const handles=['apfelbalsamico','birnen-balsamico','apfelessig','balsamico-duo','birnel','thurgauer-apfelharass','thurgauer-choerbli'];
 const links=products.filter(p=>handles.includes(p.handle)).flatMap(p=>
  (p.variants||[]).filter(isPurchasable).map(v=>{
   const id=String(v.id).split('/').pop();
   if(!/^\d+$/.test(id))return '';
   const label=variantTitle(p,v).replace(/^default(?: title)?$/i,'');
   const {img,note}=cardPhoto(p,v);
   return `<template data-pick="${p.handle}" data-volume="${Number(label.match(/\d+/)?.[0]||0)}">
    ${img?image(img,{width:360,sizes:'140px',title:p.title}):''}
    ${note.startsWith('Abgebildet')?'<small>'+escape(note)+'</small>':''}
    <h2 tabindex="-1" id="bt-question">${escape(p.title)}</h2>
    <strong>${label?escape(label)+' · ':''}${variantPrice(v)}</strong>
    <p></p><a href="${productUrl(p)}?variant=${id}">Zum Produkt →</a></template>`;
  })).join('');
 if(!links)return '';
 return `<div class="bt-guide container" id="produktberater" hidden>
 <button type="button" aria-haspopup="dialog" class="bt-start"><span>Produktberater · 3 Fragen</span>Was passt zu dir? <b aria-hidden="true">→</b></button>
 <dialog aria-labelledby="bt-question"><form method="dialog"><button aria-label="Schliessen">×</button></form>
 <small data-step></small><div data-body></div><footer><button type="button" data-back>← Zurück</button><button type="button" data-reset>Neu starten</button></footer></dialog>${links}</div>`;
}
export function home(products){
 return `${tastingExperience(products)}${marketDetails()}
 <div class="bt-degu-links"><a href="#balsamico-geschichte">Unsere Äpfel</a><a href="#genusswelt">Käse und Balsamico</a></div>
 <section class="hof-story" id="balsamico-geschichte">
 <img src="/assets/presse-apfelkisten.webp" alt="Frisch geerntete Äpfel in unseren Holzkisten in Maischhausen" width="900" height="675" loading="lazy">
 <div><p class="home-place">FAMILIE ZEHNDER · MAISCHHAUSEN</p><h2>Vom Waldhöfler bis zum Usterapfel</h2>
 <p>Seit rund 20 Jahren stellen wir in unserer Familie Essig her. Auf unserem Holzherd lassen wir den Süssmost langsam eindicken. Seine natürliche Fruchtsüsse verbindet sich mit der feinen Säure unseres drei Jahre gereiften Apfelessigs.</p>
 <a href="/sortenbuch">Unsere Apfelsorten</a> · <a href="/ueber-uns">Unsere Familie</a></div></section>
 <section class="hof-story hof-table" id="genusswelt">
 <div><p class="home-place">AUS UNSERER KÜCHE</p><h2>Ein Stück Käse, zwei Bissen</h2><p>Probier ein Stück gereiften Hartkäse zuerst pur. Gib auf den zweiten Bissen einen Tropfen Apfelbalsamico. Schmeckst du, wie die Fruchtsüsse die Würze des Käses abrundet?</p><a href="/pages/genusswelt">Zwölf Käse und ihre Begleiter</a></div>
 <div><h2>Geschenke aus Maischhausen</h2><p>Was mag der Mensch, den du beschenken möchtest? Wähle einen unserer Körbe oder stell selbst zusammen, was hineinpasst.</p><a href="/geschenkkoerbe">Geschenkkörbe</a> · <a href="/geschenk-konfigurator">Selbst zusammenstellen</a><p><a href="/genussreise-maischhausen">Hofbesuch und Degustation</a></p></div></section>
 ${pressCoverage()}
 <details class="hof-more"><summary>Hoffilm, Degustation und Produktberater</summary>${tastingDetailPhoto()}${advisor(products)}${imageFilm(products.find(p=>/s[üu]ssmost|apfelmost/i.test(p.title)))}</details>
 <details class="hof-more"><summary>Geschenkkorb und Firmenangebote</summary>${thurgauerChoerbli(products)}<a href="/firmengeschenke">Firmenangebote</a> · <a href="/saisonales">Saisonales</a></details>
 <details class="hof-more"><summary>Lucias Kochservice und Rezepte</summary><section class="container bt-lucia-home" aria-labelledby="BtLuciaTeaser"><div><p class="cooking-eyebrow">KOCHSERVICE IM THURGAU</p><h2 id="BtLuciaTeaser">Lucia kocht für dich</h2><p>Für bis zu 20 Gäste kocht Lucia bei dir zu Hause. Was auf den Tisch kommt, besprecht ihr gemeinsam.</p><a class="bt-degu-secondary" href="/kochservice">Lucias Kochservice entdecken</a></div><img src="/assets/lucia-kocht.jpg" width="1170" height="1463" alt="Lucia Zehnder, Köchin EFZ" loading="lazy" decoding="async"></section>${blogTeaser()}</details>`;
}
export function giftConfigurator(products){
 const cards=products.filter(p=>!pricePending(p)).map(p=>card(p,{gift:true,context:'gift',details:'',copy:p.productType||'Spezialität'})).join('');
 return `<section class="container page-content gift-builder-page"><nav class="breadcrumbs" aria-label="Brotkrumennavigation"><a href="/">Startseite</a><span aria-hidden="true"> / </span><span>Geschenk zusammenstellen</span></nav><h1>Geschenk zusammenstellen</h1><p class="gift-builder-intro">Wähle aus, was du verschenken möchtest, und bestimme Grösse und Menge.</p><details class="gift-message"><summary id="GiftMessageTitle">Grusskarte hinzufügen <span>(optional)</span></summary><div class="gift-message-presets" aria-label="Textvorschläge"><span>Textvorschlag:</span><button type="button" data-greeting-preset="Alles Liebe! Ich wünsche dir viel Freude damit.">Alles Liebe</button><button type="button" data-greeting-preset="Herzliche Gratulation und die besten Wünsche!">Herzliche Gratulation</button><button type="button" data-greeting-preset="Ein herzliches Dankeschön!">Danke sagen</button></div><label for="GiftMessage">Dein Grusstext <span>(optional)</span></label><textarea id="GiftMessage" name="greetingCard" form="GiftConfigurator" rows="5" maxlength="500" placeholder="Beginne hier mit deiner persönlichen Nachricht …" aria-describedby="GiftMessageHelp GiftMessageCount" data-gift-message></textarea><div class="gift-message-meta"><small id="GiftMessageHelp">Bis zu 500 Zeichen. Die Nachricht wird mit deiner Bestellung übermittelt.</small><small id="GiftMessageCount" data-gift-message-count aria-live="polite">0 / 500</small></div></details><label class="gift-builder-search-label" for="GiftSearch">Produkte filtern</label><input id="GiftSearch" type="search" placeholder="Zum Beispiel Süssmost" data-gift-search-input><form id="GiftConfigurator"><div class="pc-grid">${cards||'<p>Momentan sind keine Produkte verfügbar.</p>'}</div><aside class="gift-builder-summary" aria-live="polite"><div><p class="gift-builder-count" data-gift-count>0 Produkte ausgewählt</p><p class="gift-builder-total"><strong data-gift-total>CHF 0.00</strong></p></div><button class="button" type="submit" data-gift-submit disabled>In den Warenkorb</button><p data-gift-error class="form-error" role="alert"></p></aside><p class="checkout-note gift-builder-note">Die Auswahl kommt als einzelne Produkte in den Warenkorb. Verfügbarkeit und Preise werden im Warenkorb geprüft. Verpackung und Versand siehst du im Checkout.</p></form><noscript><p class="checkout-note">Bitte aktiviere JavaScript, um dein Geschenk zusammenzustellen und in den Warenkorb zu legen.</p></noscript></section>`;
}

export function listing(products,{q='',category='',gifts=false,search=false,seasonal=false,vinegar=false}={}){
 const categoryOf=p=>p.handle==='apfelbalsamico'&&!p.productType?'Essig & Balsamico':p.productType;
 const categories=[...new Set(products.map(categoryOf).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'de'));
 const normalized=q.toLocaleLowerCase('de');
 const isSeasonal=p=>seasonalBasketHandles.has(p.handle)||(p.tags||[]).some(tag=>['saisonal','saisonales'].includes(String(tag).trim().toLocaleLowerCase('de')));
 const filtered=products.filter(p=>(!gifts||q||!seasonalBasketHandles.has(p.handle))&&(!gifts||['Geschenkskorb','Geschenksets'].includes(p.productType))&&(!seasonal||isSeasonal(p))&&(!category||categoryOf(p)===category)&&(!q||`${p.title} ${p.description} ${p.productType}`.toLocaleLowerCase('de').includes(normalized)));
 // Promote only a matching item in the filtered copy, never the cached Shopify catalogue.
 if(!gifts&&!seasonal){
  const first=filtered.findIndex(p=>p.handle==='apfelbalsamico');
  if(first>0)filtered.unshift(filtered.splice(first,1)[0]);
 }
 // The two-column shop toolbar needs filters and tabs. A category intro uses the full width.
 const shop=!gifts&&!search&&!seasonal&&!vinegar;
 const heading=vinegar?'Essig und Balsamico aus dem Thurgau':search?'Produkte suchen':gifts?'Geschenkkörbe und Duos aus dem Thurgau':seasonal?'Saisonales':'Shop';
 const tabs=!gifts&&!search?`<nav class="catalog-tabs" aria-label="Sortiment"><a href="/sortiment" ${seasonal?'':'aria-current="page"'}>Alle Produkte</a><a href="/saisonales" ${seasonal?'aria-current="page"':''}>Saisonales</a></nav>`:'';
 const filters=`<form class="catalog-filter" action="${search?'/suche':gifts?'/geschenkkoerbe':seasonal?'/saisonales':'/sortiment'}" method="get"><div><label for="CatalogSearch">Produkt suchen</label><input id="CatalogSearch" type="search" name="q" value="${escape(q)}" placeholder="Zum Beispiel Süssmost"></div>${!gifts?`<div><label for="Category">Kategorie</label><select id="Category" name="kategorie"><option value="">Alle Produkte</option>${categories.map(c=>`<option ${c===category?'selected':''} value="${escape(c)}">${escape(c)}</option>`).join('')}</select></div>`:''}<button class="button" type="submit">${icon('search')}Suchen</button>${q||category?`<a href="${gifts?'/geschenkkoerbe':seasonal?'/saisonales':'/sortiment'}">Alle anzeigen</a>`:''}</form>`;
 const empty=seasonal?'<div class="seasonal-empty"><h2>Neue saisonale Produkte folgen bald</h2><p>Entdecke bis dahin die Spezialitäten aus unserem Sortiment.</p><a class="text-link" href="/sortiment">Alle Produkte ansehen</a></div>':'<p>Keine passenden Produkte gefunden. Probiere einen anderen Suchbegriff.</p>';
 return `<section class="container page-content${shop?' shop-catalog':''}"><div class="bt-heading"><h1>${heading}</h1></div>${vinegar?`<p class="editorial">Was passt zu deinem Gericht? Für Rüeblisalat nehmen wir Apfelessig, für Nüsslisalat den fruchtigeren Apfelbalsamico. Zu einem Stück Sbrinz probierst du am besten einen Tropfen Birnenbalsamico.</p><p>${products.some(p=>p.handle==='balsamico-duo')?'<a class="journal-read" href="/produkte/balsamico-duo">Apfel und Birne im Balsamico-Duo probieren</a> · ':''}<a href="/kontakt#anfahrt">In Maischhausen abholen</a></p>`:''}${gifts?'<p class="editorial">Unsere Geschenkkörbe und Harassen füllen wir in Maischhausen mit Spezialitäten aus dem Thurgau. Wähle ein fertiges Chörbli oder stelle deinen Harass selbst zusammen. Wir versenden in der Schweiz. Abholen kannst du dein Geschenk in Guntershausen bei Aadorf.</p><p><a class="journal-read" href="/firmengeschenke">Geschenke für Mitarbeitende und Kunden anfragen →</a></p>':''}${shop&&!vinegar?advisor(products):''}${vinegar?'':tabs}${vinegar?'':shop?`<details class="shop-filters"${q||category?' open':''}><summary>${icon('search')}Suche &amp; Filter ${icon('chevron')}</summary>${filters}</details>`:filters}<p class="results-count">${filtered.length} ${filtered.length===1?'Produkt':'Produkte'}</p><div class="pc-grid" id="produkte">${filtered.map(p=>card(p,{featured:gifts,details:giftDetails(p,undefined,products)})).join('')||empty}</div>${gifts?`<p class="gift-contact">Du möchtest dein Geschenk individuell zusammenstellen? <a href="/geschenk-konfigurator">Geschenk jetzt konfigurieren</a>.</p>`:''}</section>${gifts&&!q?thurgauerChoerbli(products)+seasonalGiftBaskets(products):''}${category==='Säfte'&&!search&&!seasonal&&!gifts?imageFilm(products.find(p=>/s[üu]ssmost|apfelmost/i.test(p.title))):''}`;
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
 apfelbalsamico:['Ein paar Tropfen zum Schluss.','Für unseren Apfelbalsamico verwenden wir 33 Thurgauer Apfelsorten. Langsam eingekochter Süssmost rundet die Säure unseres drei Jahre gereiften Apfelessigs ab.','Ein paar Tropfen auf reifen Hartkäse, warmen Ofenkürbis oder Vanilleglace mit warmen Birnen.'],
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
 return `<section class="bt-variant-picker" aria-label="Flaschengrössen und Varianten"><p class="bt-editorial-kicker">Grösse wählen</p><ul>${p.variants.map(v=>{
 const label=escape(variantTitle(p,v)), price=variantPrice(v);
 const id=v.id.match(/\/(\d+)$/)?.[1];
 if(!isPurchasable(v)||!id)return `<li><span class="bt-variant-disabled"><strong>${label}</strong><small>${hasPrice(v)?'Ausverkauft':'Preis folgt'}</small></span></li>`;
 return `<li><a href="${productUrl(p)}?variant=${id}#bestellen"${v.id===shown.id?' aria-current="true"':''}><strong>${label}</strong><small>${price}</small></a></li>`;
 }).join('')}</ul></section>`;
}
export function productPage(p,preferredVariant,catalog=[]){const shown=preferredVariant||p.variants.find(isPurchasable)||p.variants[0];return `<section class="container page-content"><nav class="breadcrumbs" aria-label="Brotkrumennavigation"><a href="/sortiment">Sortiment</a><span aria-hidden="true"> / </span><span>${escape(p.title)}</span></nav><div class="product-detail${p.handle==="apfelbalsamico"?" product-detail--apfelbalsamico":isGiftBasket(p.handle)?" product-detail--gift-basket":""}">${/s[üu]ssmost|apfelmost/i.test(p.title)?mostGallery(p,preferredVariant):productGallery(p,preferredVariant)}<div><p class="product-type">${escape(p.productType)}</p><h1>${escape(p.title)}${p.handle==='apfelbalsamico'?' aus dem Thurgau':''}</h1>${p.handle==='apfelbalsamico'?'<p class="hof-intro">In unserem Apfelbalsamico stecken 33 Thurgauer Apfelsorten. In Maischhausen kochen wir Süssmost auf dem Holzherd ein und mischen den Dicksaft mit unserem drei Jahre gereiften Apfelessig.</p>':p.handle==='birnen-balsamico'?'<p class="hof-intro">Für unseren Birä Balsamico mischen wir in Maischhausen im Thurgau Birnenessig mit Birnendicksaft. Probier zwei Tropfen auf einem Löffel Vanilleglace.</p>':''}<p class="detail-price" data-price>${variantPrice(shown)}</p><p class="bt-product-availability" aria-live="polite"><span data-bt-stock>${isPurchasable(shown)?'Verfügbar':hasPrice(shown)?'Ausverkauft':'Preis folgt'}</span><span data-bt-pickup ${isPurchasable(shown)?'':'hidden'}>Versand in der Schweiz oder <a href="/kontakt#anfahrt">kostenlose Abholung bei Aadorf</a>.</span></p>${giftDetails(p,shown)}<div id="bestellen">${variantLinks(p,shown)}${buyForm(p,{detail:true,preferredVariant})}</div>${p.handle==='apfelbalsamico'?profile()+'<a class="sb-link" href="/sortenbuch">Entdecke unsere Apfelsorten</a>':''}${p.handle==='apfelbalsamico'?'':shortProductDescription(p)}${['apfelbalsamico','birnen-balsamico'].includes(p.handle)&&catalog.some(item=>item.handle==='balsamico-duo')?'<p><a class="journal-read" href="/produkte/balsamico-duo">Apfel und Birne im Balsamico-Duo probieren</a></p>':''}${productReading(p)}<p class="checkout-note">${shippingDetails}</p></div></div></section>${genuss(p.handle)}${/s[üu]ssmost|apfelmost/i.test(p.title)?imageFilm(p):''}`;}
export function contact(){
 const mailDraft=`mailto:${EMAIL}?subject=${encodeURIComponent('Anfrage an Biottos Lädeli')}`;
 const phoneIcon='<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M8 3H5a2 2 0 0 0-2 2c0 8.8 7.2 16 16 16a2 2 0 0 0 2-2v-3l-5-2-2 2a13 13 0 0 1-6-6l2-2Z"/></svg>';
 return `<section class="container page-content contact">
 <h1>Kontakt und Abholung bei Aadorf</h1>
 <section id="anfahrt" aria-labelledby="AnfahrtTitel">
  <h2 id="AnfahrtTitel">Biottos Lädeli in Maischhausen</h2>
  <p>Hauptstrasse 90, 8357 Guntershausen · Gemeinde Aadorf, Thurgau</p>
  <p id="abholung">Bestell online und warte auf unsere Abholbestätigung. Danach kannst du deine Bestellung von Montag bis Samstag zwischen 08:00 und 21:00 Uhr kostenlos abholen. Am Sonntag ist geschlossen.</p>
  <p>Für eine persönliche Beratung im Lädeli sind wir zu festen Zeiten da. Ruf vor deinem Besuch kurz an, damit du jemanden antriffst.</p>
  <p><a class="journal-read" href="${escape(routeToShop)}">Route in Google Maps planen</a> · <a href="tel:${PHONE}">${PHONE_DISPLAY}</a></p>
  <p><a href="/genussreise-maischhausen">Hofbesuch mit Balsamico-Degustation</a> nach Vereinbarung</p>
 </section>
 <p>Für individuelle Geschenke und Firmenbestellungen beraten wir dich gerne.</p>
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
     <p>Am Telefon können wir deine Fragen gleich besprechen.</p>
     <a href="tel:${PHONE}">${PHONE_DISPLAY}</a>
    </div>
   </details>
  </div>
 </section>
 <section class="contact-faq" aria-labelledby="ContactFAQHeading"><h2 id="ContactFAQHeading">Häufige Fragen zu Abholung und Geschenken</h2><dl>${pickupFaq.map(({question,answer})=>`<dt>${escape(question)}</dt><dd>${escape(answer)}</dd>`).join('')}</dl></section>
 </section>`;
}
export function cookingService(){return `<section class="cooking-hero" aria-labelledby="CookingHeading"><div class="container cooking-hero-inner"><div class="cooking-hero-copy"><p class="cooking-eyebrow">KOCHSERVICE IM THURGAU · BIS 20 PERSONEN</p><h1 id="CookingHeading">Kochen mit Lucia<br>bei dir zu Hause</h1><p class="cooking-lead">Während du mit deinen Gästen am Tisch sitzt, kocht Lucia in deiner Küche. Vom Einkauf bis zum Abwasch übernimmt sie alles rund ums Menü.</p><a class="button cooking-cta" href="#KochserviceAnfrage">Lucia unverbindlich anfragen ${icon('arrow')}</a><ul class="cooking-facts"><li>Private Anlässe</li><li>Menü nach Wunsch</li><li>Ganzer Kanton Thurgau</li></ul></div><figure class="cooking-portrait"><img src="/assets/lucia-kocht.jpg" width="1170" height="1463" alt="Lucia Zehnder als Köchin EFZ mit ihrer Abschlussurkunde" loading="eager" fetchpriority="high"><figcaption>Lucia Zehnder · Köchin EFZ</figcaption></figure></div></section><section class="container cooking-process" aria-labelledby="CookingProcessHeading"><p class="cooking-eyebrow">ENTSPANNT GASTGEBERIN SEIN</p><h2 id="CookingProcessHeading">So plant ihr euren Abend</h2><ol class="cooking-steps"><li><span class="cooking-step-number">01</span><h3>Gemeinsam planen</h3><p>Erzähl Lucia, was deine Gäste gerne essen. Gemeinsam stellt ihr das Menü zusammen.</p></li><li><span class="cooking-step-number">02</span><h3>Einkauf organisieren</h3><p>Lucia plant den Einkauf und besorgt die Zutaten fürs Menü.</p></li><li><span class="cooking-step-number">03</span><h3>Bei dir zu Hause</h3><p>Lucia deckt den Tisch, kocht in deiner Küche und serviert das Essen.</p></li><li><span class="cooking-step-number">04</span><h3>Alles aufgeräumt</h3><p>Nach dem Essen übernimmt Lucia den Abwasch und räumt die Küche auf.</p></li></ol><p class="cooking-note">Für Geburtstage, Familienfeiern und andere private Anlässe mit bis zu 20 Personen im Kanton Thurgau.</p></section><section class="cooking-inspiration" aria-labelledby="CookingInspirationHeading"><div class="container cooking-inspiration-inner"><div class="bt-cooking-copy"><p class="cooking-eyebrow">FRISCH ZUBEREITET BEI DIR ZU HAUSE</p><h2 id="CookingInspirationHeading">Aus Lucias Küche</h2><p>Lucia bereitet die Gerichte bei dir zu Hause zu und bringt sie frisch an den Tisch.</p><a class="button cooking-inspiration-cta" href="#KochserviceAnfrage">Anlass mit Lucia planen ${icon('arrow')}</a></div><figure class="bt-cooking-food"><img src="/assets/lucia-menu-3.webp" width="1032" height="879" alt="Von Lucia angerichtetes Gericht mit Fenchel und Gemüse" loading="lazy" decoding="async"></figure></div></section><section class="cooking-christmas" aria-labelledby="ChristmasMenuHeading"><div class="container cooking-christmas-inner"><header class="cooking-christmas-heading"><p class="cooking-eyebrow">EIN FESTLICHES MENÜBEISPIEL</p><h2 id="ChristmasMenuHeading">Lucias Weihnachtsmenü</h2><p>So könnte ein Abend mit vier Gängen bei dir zu Hause aussehen. Welche Gerichte du servieren möchtest, besprichst du mit Lucia.</p></header><ol class="cooking-course-grid"><li class="cooking-course"><figure class="cooking-course-photo"><img src="/assets/lucia-menu-5.webp" width="1032" height="820" alt="Feine Schaumsuppe mit knusprigem Gebäck" loading="lazy" decoding="async"></figure><div class="cooking-course-copy"><p class="cooking-course-label"><span>01</span> Vorspeise</p><h3>Feine Schaumsuppe</h3><p>Zum Auftakt reicht Lucia knuspriges Gebäck.</p></div></li><li class="cooking-course"><figure class="cooking-course-photo"><img src="/assets/lucia-menu-1.webp" width="907" height="1208" alt="Gebratenes Fischfilet mit Linsen und Gemüse" loading="lazy" decoding="async"></figure><div class="cooking-course-copy"><p class="cooking-course-label"><span>02</span> Zwischengang</p><h3>Gebratenes Fischfilet</h3><p>Mit Linsen, Gemüse und feiner Sauce.</p></div></li><li class="cooking-course cooking-course-main"><figure class="cooking-course-photo"><img src="/assets/lucia-menu-9.jpg" width="1530" height="2040" alt="Filet im Teig, serviert mit Gemüse und essbaren Blüten" loading="lazy" decoding="async"></figure><div class="cooking-course-copy"><p class="cooking-course-label"><span>03</span> Hauptgang</p><h3>Filet im Teig</h3><p>Serviert mit Gemüse und essbaren Blüten.</p></div></li><li class="cooking-course"><figure class="cooking-course-photo"><img src="/assets/lucia-menu-7.webp" width="1220" height="1179" alt="Dessert von Lucia mit feinem Gebäck" loading="lazy" decoding="async"></figure><div class="cooking-course-copy"><p class="cooking-course-label"><span>04</span> Dessert</p><h3>Fruchtiger Abschluss</h3><p>Mit Glace und feinem Dessertgebäck.</p></div></li></ol><aside class="cooking-vegetarian"><figure><img src="/assets/lucia-menu-10.jpg" width="1530" height="2040" alt="Saisonales Ofengemüse als vegetarische Menüvariante" loading="lazy" decoding="async"></figure><div><p class="cooking-vegetarian-label">VEGETARISCHE VARIANTE</p><h3>Saisonales Ofengemüse</h3><p>Eine fleischfreie Alternative zum Filet im Teig.</p></div></aside><a class="button cooking-christmas-cta" href="#KochserviceAnfrage">Weihnachtsmenü mit Lucia besprechen <span aria-hidden="true">→</span></a></div></section><section class="container cooking-gallery" aria-labelledby="CookingGalleryHeading"><div class="cooking-gallery-heading"><p class="cooking-eyebrow">WEITERE MENÜEINDRÜCKE</p><h2 id="CookingGalleryHeading">Mehr aus Lucias Küche</h2><p>Vielleicht ist hier schon ein Gericht dabei, das du dir für deine Gäste wünschst.</p></div><div class="cooking-menu-grid"><figure class="cooking-menu-card"><img class="cooking-menu-image" src="/assets/lucia-menu-2.webp" width="1053" height="1218" alt="Von Lucia angerichtetes Menü mit Fleisch und Gemüse" loading="lazy" decoding="async"></figure><figure class="cooking-menu-card"><img class="cooking-menu-image" src="/assets/lucia-menu-3.webp" width="1032" height="879" alt="Von Lucia angerichteter Teller mit Fleisch und Fenchel" loading="lazy" decoding="async"></figure><figure class="cooking-menu-card"><img class="cooking-menu-image" src="/assets/lucia-menu-4.webp" width="1077" height="1414" alt="Von Lucia angerichtetes Gericht mit Crevetten und Gemüse" loading="lazy" decoding="async"></figure><figure class="cooking-menu-card"><img class="cooking-menu-image" src="/assets/lucia-menu-6.webp" width="1220" height="1192" alt="Von Lucia angerichtetes Spargelgericht" loading="lazy" decoding="async"></figure></div></section><section class="cooking-contact" id="KochserviceAnfrage" aria-labelledby="CookingContactHeading"><div class="container cooking-contact-inner"><div><p class="cooking-eyebrow">DEIN ANLASS MIT LUCIA</p><h2 id="CookingContactHeading">Erzähl Lucia, was du planst</h2><p>Schick eine unverbindliche Anfrage mit Datum, Ort und Gästezahl. Menü, Wünsche und Details könnt ihr anschliessend persönlich besprechen.</p><p class="cooking-email">Oder schreib direkt an <a href="mailto:${EMAIL}">${EMAIL}</a></p></div><form class="cooking-form" id="InquiryForm" data-subject="Kochservice-Anfrage für Lucia"><div class="cooking-form-grid"><div><label for="CookingName">Dein Name</label><input id="CookingName" name="name" autocomplete="name" required></div><div><label for="CookingEmail">Deine E-Mail-Adresse</label><input id="CookingEmail" name="email" type="email" autocomplete="email" required></div><div><label for="CookingDate">Datum des Anlasses</label><input id="CookingDate" name="date" type="date" required></div><div><label for="CookingLocation">Ort im Thurgau</label><input id="CookingLocation" name="location" autocomplete="address-level2" required></div><div><label for="CookingGuests">Anzahl Gäste (bis 20)</label><input id="CookingGuests" name="guests" type="number" min="1" max="20" step="1" required></div><div><label for="CookingOccasion">Anlass</label><select id="CookingOccasion" name="occasion" required><option value="" selected disabled>Bitte auswählen</option><option>Privates Essen</option><option>Geburtstag</option><option>Familienfeier</option><option>Anderer privater Anlass</option></select></div><div class="cooking-form-wide"><label for="CookingMenu">Menüwünsche, Allergien oder weitere Angaben</label><textarea id="CookingMenu" name="message" rows="5" placeholder="Erzähl Lucia von deinen Menüwünschen und dem Anlass." required></textarea></div></div><button class="button" type="submit">Anfrage per E-Mail vorbereiten ${icon('arrow')}</button><p class="cooking-form-note">Dein E-Mail-Programm öffnet sich mit den Angaben. Die Anfrage wird erst gesendet, wenn du dort auf „Senden“ klickst.</p></form></div></section>`;}
export function about(){return `<section class="container page-content bt-about" aria-labelledby="BtAboutTitle">
 <div class="bt-about-copy"><p class="bt-about-kicker">MAISCHHAUSEN · THURGAU</p><h1 id="BtAboutTitle">Über Biottos Lädeli</h1>
 <p>Wir sind die Familie Zehnder. In Maischhausen bei Aadorf stellen wir unseren <a href="/apfelessig-apfelbalsamico">Apfelessig und Apfelbalsamico</a> her.</p>
 <p>Für unseren Balsamico verwenden wir 33 Thurgauer Apfelsorten. Auf dem Holzherd kochen wir den Süssmost langsam ein, bis er dick vom Löffel fliesst. Unser Apfelessig hat dann bereits drei Jahre Zeit zum Reifen gehabt.</p>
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

export function gardenService(){return `<section class="garden-hero"><div class="container garden-hero-inner"><div><p class="garden-eyebrow">OTTO · GELERNTER BAUMSCHULIST</p><h1>Garten &amp; Obstbäume<br>mit Otto</h1><p class="garden-lead">Mit Otto durch den Garten</p><p class="garden-intro">Welcher Apfelbaum passt in deinen Garten? Wann ist der richtige Moment für den Schnitt? Otto berät dich und veredelt auch Obstbäume.</p><a class="button garden-call" href="tel:+41799350064">Otto anrufen <span aria-hidden="true">↗</span></a><p class="garden-phone">079 935 00 64 · Direkt mit Otto besprechen</p></div><figure class="garden-portrait"><img src="/assets/otto-arbeitet.jpeg" width="900" height="1600" alt="Otto bei seinen Tomatenpflanzen im Gewächshaus" loading="eager" decoding="async"><figcaption><strong>Otto</strong><span>Gelernter Baumschulist · 40 Jahre Erfahrung</span></figcaption></figure></div></section><section class="garden-impressions" aria-labelledby="GardenImpressions"><div class="container garden-impressions-inner"><div class="garden-impressions-heading"><p class="garden-eyebrow">EINBLICK IN OTTOS ARBEIT</p><h2 id="GardenImpressions">Vom Setzling bis zur Ernte</h2><p>Seit 40 Jahren arbeitet Otto mit Obstbäumen und jungen Pflanzen.</p></div><div class="garden-photo-grid"><figure class="garden-photo-card garden-photo-apples"><img src="/assets/garden-aepfel.jpg" width="4032" height="3024" alt="Rote und gelbe Äpfel in Holzkisten auf einem Wägeli" loading="lazy" decoding="async"><figcaption><span class="garden-photo-kicker">OBST &amp; SORTENVIELFALT</span><h3>Der passende Apfelbaum</h3><p>Ob du Äpfel am liebsten frisch vom Baum isst oder einlagerst, macht bei der Sortenwahl einen Unterschied.</p><a href="#GardenServices">Zur Obstbaum-Beratung ${icon('arrow')}</a></figcaption></figure><figure class="garden-photo-card garden-photo-seedlings"><img src="/assets/garden-setzlinge.jpg" width="1080" height="1254" alt="Junge grüne Salatsetzlinge mit Erdballen" loading="lazy" decoding="async"><figcaption><span class="garden-photo-kicker">JUNGE PFLANZEN</span><h3>Hier beginnt das Wachstum</h3><p>Otto zeigt dir, worauf es bei der Auswahl deiner Setzlinge ankommt.</p><a href="tel:+41799350064">Mit Otto besprechen ${icon('arrow')}</a></figcaption></figure><figure class="garden-photo-card garden-photo-salads"><img src="/assets/garden-salate.jpg" width="1080" height="795" alt="Grüne Salatköpfe in zwei Reihen neben einem Weg im Tunnel" loading="lazy" decoding="async"><figcaption><span class="garden-photo-kicker">GEMÜSEANBAU</span><h3>Grün, das Freude macht</h3><p>Im Tunnel wachsen unsere Salate. Wenn du Gemüse im eigenen Garten ziehen möchtest, frag Otto.</p><a href="tel:+41799350064">Otto anrufen ${icon('arrow')}</a></figcaption></figure></div></div></section><section class="container garden-services" aria-labelledby="GardenServices"><p class="garden-eyebrow">SO KANN OTTO DIR HELFEN</p><h2 id="GardenServices">Was braucht dein Garten?</h2><div class="garden-grid"><article><span class="garden-number" aria-hidden="true">01</span><h3>Obstbäume schneiden</h3><p>Otto schneidet Obstbäume fachgerecht und zeigt dir, worauf es für einen gesunden und ertragreichen Baum ankommt.</p><a href="tel:+41799350064">Baumschnitt besprechen ${icon('arrow')}</a></article><article><span class="garden-number" aria-hidden="true">02</span><h3>Den passenden Baum finden</h3><p>Wie viel Platz und Sonne hat dein Baum? Otto hilft dir, eine robuste Sorte für deinen Garten zu finden.</p><a href="tel:+41799350064">Sortenberatung besprechen ${icon('arrow')}</a></article><article><span class="garden-number" aria-hidden="true">03</span><h3>Obstbäume veredeln</h3><p>Mit einer Veredelung können an einem einzigen Baum verschiedene Äpfel reifen. Bei passenden Bäumen sind bis zu zwölf Sorten möglich.</p><a href="tel:+41799350064">Veredelung besprechen ${icon('arrow')}</a></article></div></section><section class="container garden-tomatoes" aria-labelledby="GardenTomatoes"><div><p class="garden-eyebrow">OTTOS TOMATENWELT</p><h2 id="GardenTomatoes">Eine Leidenschaft.<br>Viele Sorten.</h2></div><div><p>Tomaten sind Ottos Spezialität. Je nach Jahr kultiviert er bis zu <strong>35 verschiedene Sorten</strong> – von kleinen Cherrytomaten über unterschiedlichste Formen und Farben bis zu Pelati und Berner Rose.</p><p>Auch bei Fragen zu Früchten und Gemüse kannst du dich direkt an Otto wenden.</p></div></section><section class="container garden-contact" aria-labelledby="GardenContact"><div><p class="garden-eyebrow">PERSÖNLICH &amp; UNKOMPLIZIERT</p><h2 id="GardenContact">Was hast du vor?</h2><p>Ruf Otto an und erzähl ihm von deinem Garten. Gemeinsam besprecht ihr, was als Nächstes ansteht.</p></div><div class="garden-contact-action"><a class="button garden-call" href="tel:+41799350064">Otto anrufen <span aria-hidden="true">↗</span></a><a class="garden-contact-number" href="tel:+41799350064">079 935 00 64</a></div></section>`;}

function productReading(product){
 const mapping={apfelbalsamico:['apfelbalsamico-fuenf-ideen','apfelessig-oder-apfelbalsamico'],apfelessig:['apfelessig-oder-apfelbalsamico'],birnel:['birnel-vier-einfache-ideen'],'birnen-balsamico':['ofenranden-birnen-balsamico','mitbringsel-aus-dem-thurgau'],'balsamico-duo':['mitbringsel-aus-dem-thurgau']};
 const links=articles.filter(a=>(mapping[product.handle]||[]).includes(a.handle));
 if(!links.length)return '';
 const isAppleBalsamic=product.handle==='apfelbalsamico';
 return `<aside class="rte"><h2>${isAppleBalsamic?'Herkunft und Küchenideen':'Ideen zu diesem Produkt'}</h2>
 ${isAppleBalsamic?`<p><a href="${appleBalsamicStoryPath}">Was in unserem Balsamico wirklich steckt</a></p>`:''}
 <ul>${links.map(a=>`<li><a href="${articleUrl(a)}">${escape(a.title)}</a></li>`).join('')}</ul></aside>`;
}
export function corporateGifts(){return `<section class="container page-content editorial"><p class="journal-kicker">FÜR MITARBEITENDE, KUNDEN UND GESCHÄFTSPARTNER</p><h1>Firmengeschenke aus dem Thurgau</h1><p>Ein Glas Birnel fürs Frühstück, Apfelbalsamico zum Käse oder ein ganzer Harass aus dem Thurgau? Wir stellen mit dir ein Geschenk für dein Team oder deine Geschäftspartner zusammen.</p><h2>Was passt zu deinem Anlass?</h2><p>Vergleiche <a href="/firmengeschenke-thurgau">drei Geschenkideen nach Budget</a> oder entdecke alle <a href="/geschenkkoerbe">Geschenkharassen und Geschenksets</a>. Die jeweiligen Produktseiten zeigen die aktuellen Inhalte, Varianten und Preise. Mit dem <a href="/geschenk-konfigurator">Geschenkkonfigurator</a> kannst du eine eigene Auswahl zusammenstellen.</p><h2>Was dürfen wir für dich zusammenstellen?</h2><p>Sag uns, wie viele Geschenke du brauchst, wie viel du pro Stück ausgeben möchtest und bis wann alles bereit sein soll. Wenn du eine Grusskarte möchtest, schreib es dazu. Wir klären persönlich mit dir, was verfügbar ist, wie wir es verpacken und welcher Termin möglich ist.</p><h2>Abholung in Guntershausen bei Aadorf</h2><p>Du kannst deine Geschenke bei uns an der Hauptstrasse 90 in 8357 Guntershausen (Maischhausen) abholen. Für grössere Bestellungen vereinbaren wir mit dir einen Abholtermin.</p><p><a class="button" href="/kontakt">Firmengeschenke anfragen</a></p><p>Telefon: <a href="tel:+41523653658">052 365 36 58</a> · E-Mail: <a href="mailto:biottoslaedeli@gmail.com">biottoslaedeli@gmail.com</a></p><h2>Noch auf der Suche nach einer Idee?</h2><p>In unserem Journal findest du <a href="/blogs/aus-dem-laedeli/mitbringsel-aus-dem-thurgau">Geschenkideen aus dem Thurgau</a> und Anregungen zur Verwendung unserer Produkte.</p></section>`;}

function kitchenNotes(path) {
 const notes = {
  '/essigakademie': [
   ['Welcher ist der beste Essig der Schweiz?', 'Für warmen Kartoffelsalat empfehlen wir Apfelessig, zu würzigem Käse Birnen-Balsamico. Welcher Essig am besten passt, entscheidet das Gericht.'],
   ['/apfelessig-apfelbalsamico','Apfelessig und Balsamico vergleichen']
  ],
  '/pages/genusswelt': [
   ['Welcher Balsamico passt zu Käse?', 'Zu Sbrinz empfehlen wir einen Tropfen Birnen-Balsamico. Zu mildem Emmentaler passt Apfelbalsamico auf einem Apfelschnitz.'],
   ['Welcher Essig passt zu Raclette?', 'Apfelessig passt zum Nüsslisalat neben dem Raclette. Für eine fruchtige Variante gib einen Tropfen Apfelbalsamico auf eine halbe Gschwellti.'],
   ['/apfelessig-apfelbalsamico','Mehr über den Apfelbalsamico von Biottos Lädeli']
  ],
  '/apfelessig-apfelbalsamico': [
   ['Woran erkenne ich hochwertigen Apfelbalsamico?', 'Probier einen Tropfen auf einem Löffel. Riechst du den Apfel schon vor dem ersten Schluck? Achte darauf, ob nach der Süsse noch eine feine Säure und Frucht bleiben. Eine dicke Konsistenz allein sagt wenig über die Qualität aus.'],
   ['Wo kann ich handwerklich hergestellten Balsamico kaufen?', 'Bei Biottos Lädeli in Maischhausen im Thurgau kannst du direkt bei der Familie Zehnder bestellen. Für unseren Apfelbalsamico aus 33 Apfelsorten verbinden wir rund drei Jahre gereiften Apfelessig mit selbst eingekochtem Süssmost.'],
   ['/pages/genusswelt','Mit Schweizer Käse probieren']
  ],
  '/geschenkkoerbe': [
   ['Was sind besondere Schweizer Feinkostprodukte?', 'Drei Ideen aus der Thurgauer Obstküche sind Birnel, Apfelbalsamico und gedörrte Zwetschgen. Serviere Birnel auf Zopf, gib etwas Balsamico zu einem Stück Bergkäse und reiche die Zwetschgen mit gerösteten Baumnüssen dazu.'],
   ['Was ist ein exklusives Geschenk aus dem Thurgau?', 'Verschenke eine kleine Blinddegustation mit Apfel- und Birnenbalsamico von Biottos Lädeli. Wickle die Flaschen in Papier, beschrifte sie mit A und B und lege eine Karte bei. «Welche Frucht schmeckst du heraus? Welche passt besser zu deinem Lieblingskäse?»'],
   ['/geschenk-konfigurator','Persönliches Geschenk zusammenstellen']
  ]
 }[path];
 if(!notes) return '';
 const [href,label]=notes.pop();
 return `<aside id="genusstipps" aria-label="Tipps von Biottos Lädeli" style="max-width:46rem;margin:clamp(2rem,6vw,5rem) auto;box-sizing:border-box;width:100%;padding:2rem clamp(1.25rem,5vw,2rem);border-top:1px solid currentColor;line-height:1.65"><small>Biottos Lädeli · Maischhausen TG</small>${notes.map(([question,answer])=>`<h2 style="font-size:clamp(1.35rem,3vw,1.9rem);line-height:1.2;margin:1.4em 0 .5em">${question}</h2><p>${answer}</p>`).join('')}<a style="text-decoration:underline" href="${href}">${label} →</a></aside>`;
}
