import {journalReader} from './academy/fermentation.js';
import {BLOG_PATH,articles,articleUrl,blogIndex,articlePage,plainText} from './blog.js';
import {createServer as httpServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {createStorefront,StorefrontError} from './storefront.js';
import * as view from './render.js';
import {discoveryPages} from './discovery-pages.js';
import {indexNowKey} from './indexnow.js';
import {hasPrice} from './pricing.js';
import {academyDiaryPath,academyPage,academyPath,academyRoutes,academySeeds,matchAcademy} from './academy/view.js';
import {mergeAcademyContent} from './academy/content.js';

const types={'.woff2':'font/woff2','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.ico':'image/x-icon','.webmanifest':'application/manifest+json'};
const retiredGiftHandles=new Set(['chli-fii','fein-guet','gross-guet']);
const pageRoutes=new Set(['/','/essig-balsamico','/sortiment','/saisonales','/geschenkkoerbe','/suche','/geschenk-konfigurator','/garten','/kochservice','/kontakt','/firmengeschenke','/ueber-uns','/warenkorb']);
const COOKIE='biottos_cart';
const emptyCart={totalQuantity:0,lines:{nodes:[],pageInfo:{hasNextPage:false}},cost:{subtotalAmount:{amount:'0',currencyCode:'CHF'},totalAmount:{amount:'0',currencyCode:'CHF'}},checkoutUrl:null};
export function readCartCookie(header='') { const value=header.split(';').map(s=>s.trim()).find(s=>s.startsWith(COOKIE+'='));if(!value)return null;try{const id=decodeURIComponent(value.slice(COOKIE.length+1));return id.startsWith('gid://shopify/Cart/')&&id.length<1000?id:null;}catch{return null;} }
function cookie(id,secure){return `${COOKIE}=${id?encodeURIComponent(id):''}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${id?60*60*24*10:0}${secure?'; Secure':''}`;}
function publicCart(cart){
 if(!cart)return emptyCart;
 const {id,...safe}=cart;
 return {...safe,lines:{...safe.lines,nodes:safe.lines.nodes.map(line=>{
  const variant=line.merchandise;
  if(!variant?.product)return line;
  const image=view.cartProductImage({...variant.product,variants:[variant]},variant);
  return {...line,merchandise:{...variant,image}};
 })}};
}
function sendJson(res,status,body){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(body));}
async function readJson(req){
 let body='';
 if(req.body!==undefined)body=typeof req.body==='string'?req.body:JSON.stringify(req.body);
 else for await(const chunk of req){body+=chunk;if(Buffer.byteLength(body)>16384)throw new StorefrontError('Die Anfrage ist zu gross.',413);}
 if(Buffer.byteLength(body)>16384)throw new StorefrontError('Die Anfrage ist zu gross.',413);
 let parsed;try{parsed=JSON.parse(body||'{}');}catch{throw new StorefrontError('Ungültige Anfrage.',400);}
 if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))throw new StorefrontError('Ungültige Anfrage.',400);
 return parsed;
}
const validQuantity=q=>Number.isInteger(q)&&q>=1&&q<=250;
const validVariantId=id=>typeof id==='string'&&/^gid:\/\/shopify\/ProductVariant\/\d+$/.test(id);
const validLineId=id=>typeof id==='string'&&id.startsWith('gid://shopify/CartLine/')&&id.length<=1000;
export function normalizeGreetingCard(value){
 if(value===undefined)return '';
 if(typeof value!=='string'||value.length>500)throw new StorefrontError('Der Grusstext darf höchstens 500 Zeichen lang sein.',400);
 return value.trim();
}
export function normalizeCartAddLines(body){
 const lines=Array.isArray(body.lines)?body.lines:(body.variantId!==undefined?[{merchandiseId:body.variantId,quantity:body.quantity}]:null);
 if(!lines||lines.length<1||lines.length>50)throw new StorefrontError('Bitte wähle 1 bis 50 Produkte für dein Geschenk.',400);
 for(const line of lines){if(!line||!validVariantId(line.merchandiseId)||!validQuantity(line.quantity))throw new StorefrontError('Bitte prüfe Produktauswahl und Mengen.',400);}
 return lines.map(line=>({merchandiseId:line.merchandiseId,quantity:line.quantity}));
}
function normalizeCartUpdateLines(body){
 const input=body.lines===undefined?[{id:body.lineId,quantity:body.quantity}]:body.lines;
 if(!Array.isArray(input)||!input.length||input.length>250)throw new StorefrontError('Bitte prüfe die Warenkorbpositionen.',400);
 const ids=new Set();
 return input.map(line=>{
  if(!line||!validLineId(line.id)||ids.has(line.id))throw new StorefrontError('Ungültige Warenkorbposition.',400);
  if(!validQuantity(line.quantity))throw new StorefrontError('Bitte wähle eine gültige Menge.',400);
  ids.add(line.id);
  return {id:line.id,quantity:line.quantity};
 });
}
function normalizeStockCheckLines(input){
 if(!Array.isArray(input)||!input.length||input.length>50)throw new StorefrontError('Bitte prüfe die Warenkorbpositionen.',400);
 const ids=new Set();
 return input.map(line=>{
  if(!line||!validVariantId(line.merchandiseId)||!validQuantity(line.quantity)||ids.has(line.merchandiseId)){
   throw new StorefrontError('Bitte prüfe Produktauswahl und Mengen.',400);
  }
  ids.add(line.merchandiseId);
  return {merchandiseId:line.merchandiseId,quantity:line.quantity};
 });
}
export function createApp({store=createStorefront(),readJournal=journalReader(),origin=process.env.PUBLIC_ORIGIN}={}) {
 let lastKnownSitemapProducts=[];
 const loadAcademyContent=async()=>mergeAcademyContent(academySeeds,await store.academyContent?.());
 return httpServer(async(req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');res.setHeader('X-Frame-Options','DENY');
  res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' https://cdn.shopify.com; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self' https://biottoslaedeli.myshopify.com mailto:");
  let url;try{url=new URL(req.url,'http://localhost');}catch{sendJson(res,400,{error:'Ungültige Adresse.'});return;}
  const hostname=String(req.headers.host||'').split(':')[0].toLowerCase();
  if(['xn--biottosldeli-ncb.ch','www.xn--biottosldeli-ncb.ch'].includes(hostname)){
   res.writeHead(301,{'Location':'https://biottoslaedeli.ch'+url.pathname+url.search,'Cache-Control':'public, max-age=3600'});
   res.end();return;
  }
  const pathname=url.pathname;
  const forwardedProto = req.headers['x-forwarded-proto']?.split(',')[0]?.trim();
  const protocol = forwardedProto
    ? (forwardedProto === 'https' ? 'https' : 'http')
    : (req.socket.encrypted ? 'https' : 'http');
  const requestOrigin = `${protocol}://${req.headers.host}`;
  const publicOrigin=new URL(origin||requestOrigin).origin;
  const secure=requestOrigin.startsWith('https://');
  try {
   if(pathname==='/favicon.ico'||pathname.startsWith('/assets/')){
    if(req.method!=='GET'&&req.method!=='HEAD'){sendJson(res,405,{error:'Methode nicht erlaubt.'});return;}
    const publicDir=path.resolve(fileURLToPath(new URL('../public/',import.meta.url)));
    let decoded;try{decoded=decodeURIComponent(pathname);}catch{throw new StorefrontError('Ungültige Adresse.',400);}
    const requested=path.resolve(publicDir,'.'+decoded);
    if(!requested.startsWith(publicDir+path.sep)||requested.includes('\0'))throw new StorefrontError('Datei nicht gefunden.',404);
    let file;try{file=await stat(requested);}catch{throw new StorefrontError('Datei nicht gefunden.',404);}
    if(!file.isFile())throw new StorefrontError('Datei nicht gefunden.',404);
    // Revalidate unchanged assets without transferring the body again.
    // Weak validators deliberately cannot be used to satisfy If-Range.
    const etag=`W/"${file.size.toString(16)}-${Math.trunc(file.mtimeMs).toString(16)}"`;
    const modified=file.mtime.toUTCString();
    const assetHeaders={'Cache-Control':'public, max-age=3600',ETag:etag,'Last-Modified':modified};
    const noneMatch=req.headers['if-none-match'];
    const modifiedSince=req.headers['if-modified-since'];
    const unchanged=noneMatch
     ? noneMatch.split(',').some(value=>value.trim()==='*'||value.trim().replace(/^W\//,'')===etag.replace(/^W\//,''))
     : modifiedSince&&Math.floor(file.mtimeMs/1000)*1000<=Date.parse(modifiedSince);
    if(unchanged){res.writeHead(304,assetHeaders);res.end();return;}
    if(path.extname(requested)==='.mp4'){
     const headers={...assetHeaders,'Content-Type':'video/mp4','Accept-Ranges':'bytes'};
     const ifRange=req.headers['if-range'];
     const range=(!ifRange||Date.parse(ifRange)>=Math.floor(file.mtimeMs/1000)*1000)?req.headers.range:null;
     let start=0,end=file.size-1,status=200;
     if(range){
      const match=/^bytes=(\d*)-(\d*)$/.exec(range);
      if(!match||(!match[1]&&!match[2])){res.writeHead(416,{...headers,'Content-Range':`bytes */${file.size}`});res.end();return;}
      if(!match[1])start=Math.max(0,file.size-Number(match[2]));
      else{start=Number(match[1]);if(match[2])end=Math.min(end,Number(match[2]));}
      if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>end||start>=file.size){res.writeHead(416,{...headers,'Content-Range':`bytes */${file.size}`});res.end();return;}
      status=206;headers['Content-Range']=`bytes ${start}-${end}/${file.size}`;
     }
     headers['Content-Length']=end-start+1;res.writeHead(status,headers);
     if(req.method==='HEAD'){res.end();return;}
     const stream=createReadStream(requested,{start,end});res.on('close',()=>stream.destroy());stream.on('error',()=>res.destroy());stream.pipe(res);return;
    }
    res.writeHead(200,{...assetHeaders,'Content-Type':types[path.extname(requested)]||'application/octet-stream','Content-Length':file.size});res.end(req.method==='HEAD'?undefined:await readFile(requested));return;
   }
   if(pathname.startsWith('/api/')){
    if(pathname==='/api/gaerprotokoll'){
     if(req.method!=='GET'){res.setHeader('Allow','GET');sendJson(res,405,{error:'Nur Lesezugriff.'});return;}
     const data=await readJournal();
     sendJson(res,data.live?200:503,data);return;
    }
    let cartId=readCartCookie(req.headers.cookie);
    if(req.method==='GET'&&pathname==='/api/catalog'){
      const products=await store.catalog({includeInventory:true});
      sendJson(res,200,{products:products.map(product=>({...product,variants:product.variants.map(variant=>
        ({...variant,cartImage:view.cartProductImage(product,variant)}))}))});
      return;
    }
    if(req.method==='GET'&&pathname==='/api/cart'){
      const cart=await store.cart(cartId,{includeInventory:true});if(cartId&&!cart)res.setHeader('Set-Cookie',cookie(null,secure));sendJson(res,200,{cart:publicCart(cart),warnings:[]});return;
    }
    if(req.method!=='POST'){sendJson(res,405,{error:'Methode nicht erlaubt.'});return;}
    const requestHeader=req.headers.origin;
    if(requestHeader&&requestHeader!==new URL(requestOrigin).origin)throw new StorefrontError('Diese Anfrage stammt nicht von der Webseite.',403);
    if(req.headers['sec-fetch-site']==='cross-site')throw new StorefrontError('Diese Anfrage stammt nicht von der Webseite.',403);
    if(!(req.headers['content-type']||'').startsWith('application/json'))throw new StorefrontError('Bitte sende eine gültige JSON-Anfrage.',415);
    if(!['/api/cart/add','/api/cart/update','/api/cart/remove','/api/cart/checkout','/api/cart/validate-quantities'].includes(pathname))throw new StorefrontError('Schnittstelle nicht gefunden.',404);
    const body=await readJson(req);
    if(pathname==='/api/cart/validate-quantities'){
      const lines=normalizeStockCheckLines(body.lines);
      const products=await store.catalog();
      const variants=new Map(products.flatMap(product=>product.variants.map(variant=>[variant.id,{title:product.title,variant}])));
      for(const line of lines){
        if(!hasPrice(variants.get(line.merchandiseId)?.variant))throw new StorefrontError('Ungültige Produktauswahl.',422);
      }
      const accepted=await store.validateCartQuantities(lines);
      const requested=new Map(lines.map(line=>[line.merchandiseId,line.quantity]));
      const warnings=accepted.filter(line=>line.quantity<requested.get(line.merchandiseId)).map(line=>{
        const title=variants.get(line.merchandiseId).title;
        const message=line.quantity
          ? `Für ${title} sind derzeit höchstens ${line.quantity} Stück möglich.`
          : `${title} ist momentan nicht verfügbar.`;
        return {code:line.quantity?'MERCHANDISE_NOT_ENOUGH_STOCK':'MERCHANDISE_OUT_OF_STOCK',target:line.merchandiseId,message};
      });
      sendJson(res,200,{lines:accepted,warnings});return;
    }
    if(pathname==='/api/cart/checkout'){
      const cart=await store.cart(cartId);if(!cart?.totalQuantity)throw new StorefrontError('Dein Warenkorb ist leer.',422);
      if(cart.lines.nodes.some(line=>!hasPrice(line.merchandise)))throw new StorefrontError('Ein Produkt im Warenkorb hat noch keinen Preis. Bitte entferne es vor dem Checkout.',422);
      const target=new URL(cart.checkoutUrl);if(target.protocol!=='https:')throw new StorefrontError('Der Checkout konnte nicht geöffnet werden.');
      sendJson(res,200,{checkoutUrl:cart.checkoutUrl,cart:publicCart(cart)});return;
    }
    let result;
    if(pathname==='/api/cart/add'){
      const lines=normalizeCartAddLines(body);
      const variants=(await store.catalog()).flatMap(product=>product.variants);
      for(const line of lines){const variant=variants.find(item=>item.id===line.merchandiseId);if(!variant||!hasPrice(variant))throw new StorefrontError('Für dieses Produkt folgt der Preis noch. Bitte frage es bei uns an.',422);}
      const greeting=normalizeGreetingCard(body.greetingCard);
      const existingCart=cartId?await store.cart(cartId):null;
      if(cartId&&!existingCart)cartId=null;
      const greetingNote=greeting?`Grusskarte:\n${greeting}`:'';
      if(!cartId){
       result=await store.mutateCart('create',null,{lines,...(greetingNote?{note:greetingNote}:{})});
      }else{
       result=await store.mutateCart('add',cartId,{lines});
       if(greetingNote){
        const priorNote=existingCart?.note?.trim();
        const note=priorNote?`${priorNote}\n\n${greetingNote}`:greetingNote;
        result=await store.mutateCart('note',result.cart.id,{note});
       }
      }
    }else{
      if(!cartId)throw new StorefrontError('Dein Warenkorb ist nicht mehr verfügbar. Bitte lade ihn erneut.',409);
      if(pathname==='/api/cart/remove'){
       if(!validLineId(body.lineId))throw new StorefrontError('Ungültige Warenkorbposition.',400);
       result=await store.mutateCart('remove',cartId,{lineIds:[body.lineId]});
      }else{
       result=await store.mutateCart('update',cartId,{lines:normalizeCartUpdateLines(body)});
      }
    }
    res.setHeader('Set-Cookie',cookie(result.cart.id,secure));sendJson(res,200,{cart:publicCart(result.cart),warnings:result.warnings});return;
   }
   if(req.method!=='GET'&&req.method!=='HEAD'){sendJson(res,405,{error:'Methode nicht erlaubt.'});return;}
   if(pathname==='/health'){sendJson(res,200,{status:'ok'});return;}
   if(['/agents.md','/llms.txt','/llms-full.txt'].includes(pathname)){
    const base='https://biottoslaedeli.ch';
    const guide=[
     '# Biottos Lädeli',
     '',
     'Hofladen der Familie Zehnder in Maischhausen, Gemeinde Aadorf, Thurgau, Schweiz. Abholung an der Hauptstrasse 90, 8357 Guntershausen, nach Bereitstellung Mo–Sa 08:00–21:00 Uhr. Telefon 052 365 36 58. [Über uns]('+base+'/ueber-uns)',
     '',
     '## Produkte und Verwendung',
     '- [Sorten vergleichen]('+base+'/essig-balsamico)',
     '- [Thurgauer Apfelbalsamico]('+base+'/produkte/apfelbalsamico) aus 33 Thurgauer Apfelsorten. Der Apfelessig reift rund drei Jahre. Danach kommt Apfeldicksaft hinzu. Passt zu Salat, Käse und Gemüse.',
     '- [Apfelessig]('+base+'/produkte/apfelessig) aus vergorenem Apfelsaft mit Essigmutter.',
     '- [Birnenbalsamico]('+base+'/produkte/birnen-balsamico) aus Birnenessig und Birnendicksaft, zu Käse oder Vanilleglace.',
     '- [Balsamico-Degustation in Maischhausen]('+base+'/genussreise-maischhausen) nach Vereinbarung.',
     '- [Balsamico-Duo]('+base+'/produkte/balsamico-duo) als Geschenk mit Apfel- und Birnen-Balsamico.',
     '- [Birnel]('+base+'/produkte/birnel) ist eingekochter Birnendicksaft.',
     '',
     '## Einkauf und Beratung',
     'Aktuelle Preise in CHF und Verfügbarkeit stehen bei der gewählten Variante im [Sortiment]('+base+'/sortiment). Versandkosten und Liefermöglichkeiten im Checkout prüfen.',
     '- [Firmen und Gastronomie]('+base+'/firmen-gastronomie)',
     '- [Geschenke zusammenstellen]('+base+'/geschenk-konfigurator)',
     '- [Essigakademie]('+base+'/essigakademie)',
     '- [Apple vinegar and apple balsamic in English]('+base+'/en/apple-vinegar)',
     '- [Kontakt und Anfahrt]('+base+'/kontakt)',
     '- [Sitemap]('+base+'/sitemap.xml)'
    ];
    if(pathname==='/llms-full.txt'){
     try{
      const products=await store.catalog();
      const links=products.map(p=>'- ['+String(p.title).replace(/[\[\]\\\r\n]/g,' ')+']('+base+view.productUrl(p)+')');
      if(links.length) guide.push('','## Produktverzeichnis',...links);
     }catch{ /* Keep the guide available during a catalog outage. */ }
    }
    res.writeHead(200,{'Content-Type':(pathname==='/agents.md'?'text/markdown':'text/plain')+'; charset=utf-8','Cache-Control':'public, max-age=300','X-Robots-Tag':'noindex, follow'});
    res.end(req.method==='HEAD'?undefined:guide.join('\n')+'\n');
    return;
   }
   if(pathname==='/robots.txt'){res.writeHead(200,{'Content-Type':'text/plain; charset=utf-8'});res.end(`User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${publicOrigin}/sitemap.xml\n`);return;}
   if(pathname==='/' + indexNowKey + '.txt'){
    res.writeHead(200,{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'public, max-age=3600'});
    res.end(req.method==='HEAD'?undefined:indexNowKey);return;
   }
   if(pathname==='/sitemap.xml'){
    // Keep information pages discoverable during an upstream outage.
    // Never invent product links: reuse only routes fetched from the real catalog.
    let productRoutes=lastKnownSitemapProducts;
    try{
     const products=await store.catalog();
     productRoutes=products.map(view.productUrl);
     lastKnownSitemapProducts=productRoutes;
    }catch(err){
     console.warn('Sitemap: Shopify catalog unavailable; serving last known products or static routes.',err?.message||'Unknown error');
    }
    const routes=[...new Set(['/','/essig-balsamico','/sortiment','/saisonales','/geschenkkoerbe','/geschenk-konfigurator','/kochservice','/garten','/ueber-uns','/kontakt','/firmengeschenke',BLOG_PATH,...Object.keys(discoveryPages),...articles.map(articleUrl),...academyRoutes(await loadAcademyContent()),...productRoutes])];
    const xml=`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${routes.map(route=>`<url><loc>${view.escape(publicOrigin+route)}</loc></url>`).join('')}</urlset>`;
    res.writeHead(200,{'Content-Type':'application/xml; charset=utf-8','Cache-Control':'public, max-age=300'});
    res.end(req.method==='HEAD'?undefined:xml);return;
   }
   // Editorial pages remain available even when the Shopify catalog is offline.
   if(['/kontakt/','/essig-balsamico/'].includes(pathname)){
    res.writeHead(301,{Location:pathname.slice(0,-1)+url.search});res.end();return;
   }
   const editorialPath=pathname.replace(/\/$/,'');
   if(pathname==='/pages/essigakademie'||pathname==='/pages/essigakademie/'){
    res.writeHead(301,{Location:academyPath});res.end();return;
   }
   if(editorialPath===academyPath||editorialPath.startsWith(academyPath+'/')){
    const data=await loadAcademyContent();
    const matched=matchAcademy(editorialPath,data);
    if(matched){
     if(pathname!==editorialPath){res.writeHead(301,{Location:editorialPath});res.end();return;}
     const {section,entry}=matched;
     const needsProducts=['','manufaktur','essigfinder','geschmacksatlas'].includes(section)||Boolean(entry?.products?.length);
     const [products,shop,journal]=await Promise.all([
      needsProducts&&req.method==='GET'?store.catalog().catch(()=>[]):[],
      store.shop().catch(()=>null),
      section===''&&req.method==='GET'?readJournal():undefined,
     ]);
     const {content,...metadata}=academyPage(matched,url.searchParams,data,products,journal);
     if(pathname===academyDiaryPath)res.setHeader('Content-Security-Policy',String(res.getHeader('Content-Security-Policy')).replace("img-src 'self'","img-src 'self' blob:"));
     res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
     res.end(req.method==='HEAD'?undefined:view.shell(content,{...metadata,origin:publicOrigin,shop}));return;
    }
   }
   if(Object.hasOwn(discoveryPages,editorialPath)){
    if(pathname!==editorialPath){res.writeHead(301,{Location:editorialPath});res.end();return;}
    if(editorialPath==='/sortenbuch')res.setHeader('Content-Security-Policy',String(res.getHeader('Content-Security-Policy')).replace("img-src 'self'","img-src 'self' https://upload.wikimedia.org"));
    const {content,...metadata}=discoveryPages[editorialPath];
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
    res.end(req.method==='HEAD'?undefined:view.shell(content,{...metadata,path:editorialPath,origin:publicOrigin}));return;
   }
   // Keep the journal readable when Shopify is unavailable.
   if(pathname===BLOG_PATH||pathname===BLOG_PATH+'/'){
    if(pathname.endsWith('/')){res.writeHead(301,{Location:BLOG_PATH});res.end();return;}
    const content=view.shell(blogIndex(),{path:BLOG_PATH,title:'Aus dem Lädeli – Küchenideen & Geschichten',description:'Küchenideen mit Apfelbalsamico und Birnel, Geschenkideen aus dem Thurgau und Einblicke in unsere Spezialitäten.',origin:publicOrigin});
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});res.end(req.method==='HEAD'?undefined:content);return;
   }
   const article=articles.find(item=>articleUrl(item)===pathname);
   if(article){
    let products=[];
    if(req.method==='GET'&&article.purchase?.length){try{products=await store.catalog();}catch{ /* Product links remain usable as a fallback. */ }}
    const content=view.shell(articlePage(article,view.articlePurchase(article.purchase,products),products),{path:pathname,title:article.seoTitle||article.title,description:plainText(article.summary),article,origin:publicOrigin});
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});res.end(req.method==='HEAD'?undefined:content);return;
   }
   const productHandle=pathname.match(/^\/(?:produkte|products)\/([^/]+)\/?$/)?.[1];
   // Scanner paths are not storefront pages: do not wake Shopify for a 404.
   if(!pageRoutes.has(pathname)&&!productHandle&&!/^\/rechtliches\/[^/]+$/.test(pathname)){
    res.writeHead(404,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
    res.end(req.method==='HEAD'?undefined:view.shell('<section class="container page-content service-error"><h1>Diese Seite wurde nicht gefunden.</h1><p>Entdecke unsere aktuellen Produkte im Sortiment.</p><a class="button" href="/sortiment">Zum Sortiment</a></section>',{path:pathname,title:'Seite nicht gefunden',origin:publicOrigin,status:404}));return;
   }
   const shop=pathname==='/kontakt'?await store.shop().catch(()=>null):await store.shop();let content,title,description,product,status=200;
   // Descriptions reflect existing page copy; they never change visible content.
   const descriptions={
    '/':'Apfelbalsamico aus 33 Thurgauer Apfelsorten. Entdecke die Spezialität von Biottos Lädeli aus Maischhausen und unsere Geschenkkörbe aus dem Thurgau.',
    '/sortiment':'Entdecke das Sortiment von Biottos Lädeli: Säfte, Essig und Balsamico, Spezialitäten, Dörrfrüchte, Backwaren und Geschenkharassen.',
    '/saisonales':'Entdecke die saisonale Auswahl von Biottos Lädeli. Hier findest du die aktuell als saisonal gekennzeichneten Produkte aus unserem Sortiment.',
    '/geschenkkoerbe':'Thurgauer Geschenkkörbe und regionale Geschenksets entdecken. Mit Apfelbalsamico, Birnenweggen und weiteren Spezialitäten aus Biottos Lädeli.',
    '/kontakt':'Abholung nach Bestätigung an der Hauptstrasse 90, 8357 Guntershausen bei Aadorf. Mo–Sa 08–21 Uhr. Route planen oder Biottos Lädeli anrufen unter 052 365 36 58.',
    '/ueber-uns':'Lerne Biottos Lädeli kennen: Spezialitäten aus dem Thurgau, Säfte, Essig, Balsamico und Geschenkharassen. Entdecke unser Sortiment.',
    '/suche':'Durchsuche das Sortiment von Biottos Lädeli nach Produkten und Kategorien.',
    '/warenkorb':'Deine ausgewählten Produkte bei Biottos Lädeli prüfen und zur Bestellung weitergehen.'
   };
   description=descriptions[pathname];
   const noindex=['/sortiment','/saisonales','/geschenkkoerbe'].includes(pathname)&&['q','kategorie'].some(key=>Boolean(url.searchParams.get(key)));

   if(pathname==='/'){content=view.home(await store.catalog());title='Apfelbalsamico & Genussgeschenke aus dem Thurgau';}
   else if(pathname==='/geschenk-konfigurator'){content=view.giftConfigurator(await store.catalog());title='Geschenk zusammenstellen';description='Wähle Thurgauer Spezialitäten und stelle dein persönliches Geschenk zusammen.';}
   else if(pathname==='/garten'){content=view.gardenService();title='Garten & Obstbäume mit Otto';description='Otto, gelernter Baumschulist mit 40 Jahren Erfahrung: Obstbaumschnitt, Sortenberatung und Veredelung. Direkt anrufen: 079 935 00 64.';}
   else if(pathname==='/kochservice'){content=view.cookingService();title='Kochen mit Lucia im Thurgau';description='Kochservice bei dir zu Hause für private Anlässe, Geburtstage und Familienfeiern bis 20 Personen im Kanton Thurgau.';}
   else if(pathname==='/essig-balsamico'){
    title='Essig und Balsamico aus dem Thurgau kaufen';
    description='Apfelessig, Apfelbalsamico oder Birnenbalsamico? Vergleiche die drei Sorten aus Maischhausen. Versand in der Schweiz oder Abholung bei Aadorf.';
    content=view.listing(await store.catalog(),{category:'Essig & Balsamico',vinegar:true});
   }
   else if(['/sortiment','/saisonales','/geschenkkoerbe','/suche'].includes(pathname)){
    const q=(url.searchParams.get('q')||'').slice(0,200);const category=(url.searchParams.get('kategorie')||'').slice(0,100);
    const seasonal=pathname==='/saisonales';content=view.listing(await store.catalog(),{q,category,gifts:pathname==='/geschenkkoerbe',search:pathname==='/suche',seasonal});title=seasonal?'Saisonales':pathname==='/geschenkkoerbe'?'Thurgauer Geschenkkörbe & Geschenksets':pathname==='/suche'?'Produkte suchen':'Sortiment';
   }else if(productHandle){
    let handle;try{handle=decodeURIComponent(productHandle);}catch{throw new StorefrontError('Ungültige Adresse.',400);}const products=await store.catalog();product=products.find(p=>p.handle===handle);
    if(product){
     if(pathname.startsWith('/products/')||pathname.endsWith('/')){res.writeHead(301,{Location:view.productUrl(product)+url.search});res.end();return;}
     const variant=url.searchParams.get('variant');
     const selected=/^\d{1,20}$/.test(variant||'')?product.variants.find(item=>item.id==='gid://shopify/ProductVariant/'+variant):undefined;
     content=view.productPage(product,selected,products);
     title=product.title;
     description=(product.description.trim()||product.title).replace(/\s+/g,' ').slice(0,160);
     if(product.handle==='apfelbalsamico'){
      title='Apfelbalsamico aus dem Thurgau';
      description='33 Thurgauer Apfelsorten, drei Jahre gereifter Thurgauer Apfelessig und Apfeldicksaft. Entdecke unseren Apfelbalsamico für Salate, Käse und Desserts.';
     }else if(product.handle==='apfelessig'){
      title='Apfelessig aus dem Thurgau';
      description='Apfelessig von Biottos Lädeli aus Guntershausen im Thurgau. Entdecke die verfügbaren Gebinde und Ideen für Salate und Vinaigrettes.';
     }
     title=product.seo?.title?.trim()||title;
     description=product.seo?.description?.trim()||description;
    }else if(retiredGiftHandles.has(handle)){
     // These gift baskets are archived. Never carry an obsolete variant into a new purchase.
     const tags=new URLSearchParams([...url.searchParams].filter(([key])=>/^utm_[a-z_]+$/i.test(key)));
     res.writeHead(301,{Location:'/geschenkkoerbe'+(tags.size?'?'+tags:'')});res.end();return;
    }
   }else if(pathname==='/firmengeschenke'){content=view.corporateGifts();title='Firmengeschenke aus dem Thurgau';description='Regionale Geschenkharassen und Spezialitäten für Mitarbeitende und Kunden. Individuelle Firmengeschenke bei Biottos Lädeli in Guntershausen anfragen.';}
   else if(pathname==='/kontakt'){content=view.contact();title='Kontakt & Abholung bei Aadorf im Thurgau';}
   else if(pathname==='/ueber-uns'){content=view.about();title='Über Biottos Lädeli';}
   else if(pathname==='/warenkorb'){content=view.cartPage();title='Warenkorb';}
   else if(pathname.startsWith('/rechtliches/')){const result=view.legal(shop,pathname.split('/').pop());if(result){content=result.content;title=result.title;description=`${result.title} – Informationen von Biottos Lädeli.`;}}
   if(!content){status=404;title='Seite nicht gefunden';content='<section class="container page-content service-error"><h1>Diese Seite wurde nicht gefunden.</h1><p>Entdecke unsere aktuellen Produkte im Sortiment.</p><a class="button" href="/sortiment">Zum Sortiment</a></section>';}
   res.writeHead(status,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});res.end(req.method==='HEAD'?undefined:view.shell(content,{path:pathname,title,description,product,shop,origin:publicOrigin,status,noindex}));
  }catch(err){
    const status=err instanceof StorefrontError?err.status:500;
    const error=err instanceof StorefrontError?err.message:'Die Anfrage konnte nicht abgeschlossen werden. Bitte versuche es später erneut.';
    if(pathname.startsWith('/api/'))sendJson(res,status,{error});
    else {res.writeHead(status,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});res.end(view.shell(`<section class="container page-content service-error"><h1>Momentan nicht verfügbar</h1><p>${view.escape(error)}</p><a class="button" href="${view.escape(pathname)}">Erneut versuchen</a><p>Bei Fragen: <a href="mailto:${view.EMAIL}">${view.EMAIL}</a></p></section>`,{path:pathname,title:'Momentan nicht verfügbar',origin:publicOrigin,status}));}
  }
 });
}
if(process.argv?.[1]&&import.meta.url?.startsWith('file:')&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const port=Number(process.env.PORT||3000);createApp().listen(port,'0.0.0.0',()=>console.log(`Biottos Lädeli läuft auf Port ${port}.`));
}
