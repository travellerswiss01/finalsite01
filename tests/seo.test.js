import test from 'node:test';
import {request as httpRequest} from 'node:http';
import assert from 'node:assert/strict';
import {createApp} from '../src/server.js';
import {shell,productUrl,image,cartProductImage} from '../src/render.js';
import {PRESS_PATH,VINEGAR_GUIDES,pressReports} from '../src/discovery-pages.js';
import {indexNowKey} from '../src/indexnow.js';
import {normalizedProduct} from './fixtures.js';

const canonicalOrigin='https://biottoslaedeli.ch';
async function run(fn,{catalog=async()=>[normalizedProduct]}={}){
 const app=createApp({origin:canonicalOrigin+'/',store:{catalog,shop:async()=>null}});
 await new Promise(resolve=>app.listen(0,'127.0.0.1',resolve));
 const base=`http://127.0.0.1:${app.address().port}`;
 try{await fn(async(path,options={})=>{const response=await fetch(base+path,options);return {status:response.status,html:await response.text(),headers:response.headers};});}
 finally{app.closeAllConnections();await new Promise(resolve=>app.close(resolve));}
}
const meta=(html,name)=>html.match(new RegExp(`<meta name="${name}" content="([^"]*)"`))?.[1];
const data=html=>[...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map(match=>JSON.parse(match[1]));

test('a cart thumbnail identifies a photographed bottle that differs from the selected size',()=>{
 const original={url:'https://cdn.shopify.com/files/1000007749.png?v=1'};
 const variant={title:'250ml',image:original};
 const product={handle:'apfelbalsamico',title:'Apfelbalsamico',images:[original],variants:[variant]};
 const photo=cartProductImage(product,variant);
 assert.equal(photo.note,'Abgebildet: 100 ml.');
 assert.match(photo.altText,/100 ml/);
 assert.equal(new URL(photo.url).searchParams.get('width'),'220');
});

test('flagship and gift pages expose accurate search snippets and page-specific previews',()=>run(async get=>{
 const product=await get('/produkte/apfelbalsamico?utm_source=qa');
 assert.equal(product.status,200);
 assert.match(product.html,/<title>Apfelbalsamico aus dem Thurgau \| Biottos Lädeli<\/title>/);
 assert.match(meta(product.html,'description'),/33 Thurgauer Apfelsorten, drei Jahre gereifter Thurgauer Apfelessig/);
 assert.match(product.html,/rel="canonical" href="https:\/\/biottoslaedeli\.ch\/produkte\/apfelbalsamico"/);
 assert.equal(data(product.html).find(item=>item['@type']==='Product').name,'Apfelbalsamico');
 const gift=await get('/geschenkkoerbe');
 assert.match(gift.html,/<title>Thurgauer Geschenkkörbe &amp; Geschenksets \| Biottos Lädeli<\/title>/);
 assert.match(meta(gift.html,'description'),/regionale Geschenksets/);
 assert.ok(gift.html.includes('property="og:image" content="'+canonicalOrigin+'/assets/thurgauer-choerbli-920.webp"'));
 const photo=await get('/assets/thurgauer-choerbli-920.webp');
 assert.equal(photo.status,200);
 assert.match(photo.headers.get('content-type'),/image\/webp/);
 const home=await get('/');
 assert.ok(home.html.includes('property="og:image" content="'+canonicalOrigin+'/assets/hero.jpg"'));
},{catalog:async()=>[{...normalizedProduct,handle:'apfelbalsamico',title:'Apfelbalsamico'}]}));

test('homepage puts 33 apple varieties first and keeps the shipping band visible but out of Google snippets',()=>run(async get=>{
 const home=await get('/');
 assert.equal(home.status,200);
 assert.match(meta(home.html,'description'),/^Apfelbalsamico aus 33 Thurgauer Apfelsorten\./);
 assert.match(home.html,/<div class="announcement" data-nosnippet>/);
 assert.match(home.html,/Gratisversand in der Schweiz ab CHF 150/);
 assert.match(home.html,/Aus 33 Thurgauer Apfelsorten\./);
 assert.match(home.html,/<a class="bt-degu-request-link" href="#BtDegustationRequest">Degustation anfragen/);
 assert.match(home.html,/<details class="bt-degu-request" id="BtDegustationRequest">/);
 assert.match(home.html,/<dialog id="BtDegustationDialog"/);
 assert.ok(home.html.indexOf('id="BtDegustationDate"')<home.html.indexOf('id="BtDegustationPeople"'));
 assert.match(home.html,/id="BtDegustationDate" name="date" type="date"/);
 assert.equal((home.html.match(/href="#BtDegustationRequest"/g)||[]).length,2);
 const contact=await get('/kontakt');
 assert.doesNotMatch(contact.html,/<div class="announcement" data-nosnippet>/);
}));

test('key pages have distinct server-rendered descriptions and canonical URLs',()=>run(async get=>{
 const routes=['/','/sortiment','/saisonales','/geschenkkoerbe','/geschenk-konfigurator','/kontakt','/ueber-uns','/garten','/kochservice',productUrl(normalizedProduct)];
 const descriptions=new Set();
 for(const route of routes){
  const {status,html}=await get(route);assert.equal(status,200,route);
  const description=meta(html,'description');assert.ok(description?.length,route);assert.ok(!descriptions.has(description),route);descriptions.add(description);
  assert.ok(html.includes(`rel="canonical" href="${canonicalOrigin+route}"`),route);
  assert.equal(meta(html,'robots'),undefined,route);
  assert.equal((html.match(/<h1[ >]/g)||[]).length,1,route);
 }
}));
test('search, cart, filtered listings and errors are noindex while tracking URLs retain their canonical',()=>run(async get=>{
 for(const route of ['/suche?q=Apfel','/warenkorb','/sortiment?q=Test','/sortiment?kategorie=S%C3%A4fte','/saisonales?q=Test','/geschenkkoerbe?q=Test','/unbekannt','/produkte/fehlt']){
  const {html}=await get(route);assert.equal(meta(html,'robots'),'noindex',route);
 }
 const tracked=await get('/sortiment?utm_source=test');assert.equal(meta(tracked.html,'robots'),undefined);assert.ok(tracked.html.includes(`rel="canonical" href="${canonicalOrigin}/sortiment"`));
 const robots=(await get('/robots.txt')).html;assert.ok(!robots.includes('Disallow: /suche'));assert.ok(!robots.includes('Disallow: /warenkorb'));assert.ok(robots.includes('Disallow: /api/'));assert.ok(robots.includes(`Sitemap: ${canonicalOrigin}/sitemap.xml`));
}));

test('existing product URLs drop a trailing slash and preserve variant and attribution parameters',()=>run(async get=>{
 const route=productUrl(normalizedProduct);
 const query='?variant=1&utm_source=weihnachtsmarkt_aadorf&utm_medium=qr&utm_campaign=dezember_2026';
 const redirect=await get(route+'/'+query,{redirect:'manual'});
 assert.equal(redirect.status,301);
 assert.equal(redirect.headers.get('location'),route+query);
 const landing=await get(route+query);
 assert.equal(landing.status,200);
 assert.ok(landing.html.includes(`<link rel="canonical" href="${canonicalOrigin+route}">`));
 assert.equal((await get('/produkte/fehlt/',{redirect:'manual'})).status,404);
}));

test('sitemap stays valid if Shopify catalog is temporarily unavailable',async()=>{
 let shouldFail=false;
 const app=createApp({origin:canonicalOrigin,store:{
  shop:async()=>null,
  catalog:async()=>{if(shouldFail)throw new Error('Shopify unavailable');return [normalizedProduct];}
 }});
 await new Promise(resolve=>app.listen(0,'127.0.0.1',resolve));
 const base='http://127.0.0.1:'+app.address().port;
 try{
  const first=await fetch(base+'/sitemap.xml');
  assert.equal(first.status,200);
  assert.match(first.headers.get('content-type'),/application\/xml/);
  const original=await first.text();
  assert.ok(original.includes(canonicalOrigin+productUrl(normalizedProduct)));
  shouldFail=true;
  const fallback=await fetch(base+'/sitemap.xml');
  assert.equal(fallback.status,200);
  const restored=await fallback.text();
  assert.equal(restored,original);
  const head=await fetch(base+'/sitemap.xml',{method:'HEAD'});
  assert.equal(head.status,200);
  assert.equal(await head.text(),'');
 }finally{app.closeAllConnections();await new Promise(resolve=>app.close(resolve));}
});

test('cold-start sitemap still serves verified static routes if upstream is unavailable',()=>run(async get=>{
 const res=await get('/sitemap.xml');
 assert.equal(res.status,200);
 assert.ok(res.html.includes('<urlset'));
 assert.ok(res.html.includes(canonicalOrigin+'/kontakt'));
 assert.ok(!res.html.includes('/produkte/test-produkt'));
},{catalog:async()=>{throw new Error('Shopify unavailable');}}));

test('every sitemap location resolves and excludes utility, filter and missing pages',()=>run(async get=>{
 const xml=(await get('/sitemap.xml')).html;
 const locations=[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(match=>match[1]);
 assert.equal(new Set(locations).size,locations.length);
 assert.ok(locations.includes(canonicalOrigin+productUrl(normalizedProduct)));
 for(const location of locations){assert.ok(location.startsWith(canonicalOrigin+'/'));assert.ok(!/[?]|warenkorb|suche/.test(location));const result=await get(new URL(location).pathname);assert.equal(result.status,200,location);assert.equal(meta(result.html,'robots'),undefined,location);}
}));
test('product structured data preserves source prices and stock, escapes content and invents no SKU',()=>{
 const product={...normalizedProduct,title:'Produkt </script><script>alert(1)</script>',images:[],variants:[...normalizedProduct.variants,{...normalizedProduct.variants[0],id:'gid://shopify/ProductVariant/2',availableForSale:false,price:{amount:'12.75',currencyCode:'CHF'}}]};
 const html=shell('<h1>Produkt</h1>',{product,path:productUrl(product),origin:canonicalOrigin});
 const [schema,breadcrumb]=data(html);
 assert.equal(schema.name,product.title);assert.deepEqual(schema.image,[product.featuredImage.url]);
 assert.equal(schema.offers[0].price,'8.50');assert.equal(schema.offers[1].price,'12.75');assert.equal(schema.offers[1].availability,'https://schema.org/OutOfStock');
 assert.ok(schema.offers.every(offer=>!('sku' in offer)));assert.ok(!('aggregateRating' in schema));assert.ok(!html.includes('<script>alert(1)</script>'));
 assert.equal(breadcrumb['@type'],'BreadcrumbList');assert.equal(breadcrumb.itemListElement[0].item,canonicalOrigin+'/sortiment');
});
const sizeVariants=[
 {...normalizedProduct.variants[0],title:'100 ml',image:{url:'https://cdn.shopify.com/files/1000007749.png?v=1'}},
 {...normalizedProduct.variants[0],id:'gid://shopify/ProductVariant/2',title:'500 ml',availableForSale:false,
  price:{amount:'36.90',currencyCode:'CHF'},image:{url:'https://cdn.shopify.com/files/apfelbalsamico-500ml-vorderseite-weiss.png?v=1'}},
];
const sizedBalsamico={...normalizedProduct,handle:'apfelbalsamico',title:'Apfelbalsamico',vendor:'Biottos Lädeli',variants:sizeVariants};

test('size variants with matching photos have one ProductGroup and exact linked offers',()=>run(async get=>{
 const {status,html}=await get('/produkte/apfelbalsamico?variant=2');
 assert.equal(status,200);
 const base=canonicalOrigin+'/produkte/apfelbalsamico';
 assert.ok(html.includes(`<link rel="canonical" href="${base}">`));
 assert.match(html,/<option value="2"[^>]+ selected /);
 const [group,breadcrumb]=data(html);
 assert.deepEqual(data(html).map(item=>item['@type']),['ProductGroup','BreadcrumbList']);
 assert.equal(group.url,base);
 assert.equal(group.productGroupID,'1');
 assert.deepEqual(group.brand,{'@id':'https://biottoslaedeli.ch/#brand','@type':'Brand',name:'Biottos Lädeli'});
 assert.equal(group.description,sizedBalsamico.description);
 assert.deepEqual(group.variesBy,['https://schema.org/size']);
 assert.equal(group.hasVariant.length,2);
 for(const [index,variant] of group.hasVariant.entries()){
  const source=sizeVariants[index];
  const url=base+'?variant='+source.id.split('/').at(-1);
  assert.equal(variant['@type'],'Product');
  assert.equal(variant['@id'],url+'#product');
  assert.equal(variant.size,source.title);
  assert.equal(variant.name,'Apfelbalsamico · '+source.title);
  assert.equal(variant.description,`Gebinde: ${source.title}. ${sizedBalsamico.description}`);
  assert.equal(variant.image,source.image.url);
  assert.equal(variant.url,url);
  assert.deepEqual(variant.offers,{'@type':'Offer',seller:{'@type':'Organization','@id':canonicalOrigin+'/#organization',name:'Biottos Lädeli',url:canonicalOrigin+'/'},price:source.price.amount,priceCurrency:'CHF',
   availability:'https://schema.org/'+(source.availableForSale?'InStock':'OutOfStock'),url});
  assert.ok(!('sku' in variant)&&!('gtin' in variant)&&!('mpn' in variant));
 }
 assert.equal(breadcrumb.itemListElement[1].item,base);
},{catalog:async()=>[sizedBalsamico]}));

test('product variant metadata does not infer a brand or invent product copy',()=>{
 const product={...sizedBalsamico,vendor:'Ein anderer Anbieter',description:' '};
 const [group]=data(shell('',{product,origin:canonicalOrigin,path:productUrl(product)}));
 assert.equal(group['@type'],'ProductGroup');
 assert.ok(!('brand' in group));
 assert.ok(group.hasVariant.every(variant=>!('description' in variant)));
});

test('an inaccurately sized fallback photo keeps the existing product offers',()=>{
 const product={...sizedBalsamico,variants:[...sizeVariants,{...sizeVariants[0],id:'gid://shopify/ProductVariant/3',title:'250 ml'}]};
 const [schema]=data(shell('',{product,origin:canonicalOrigin,path:productUrl(product)}));
 assert.equal(schema['@type'],'Product');
 assert.ok(!('brand' in schema));
 assert.equal(schema.offers.length,3);
});

test('homepage local business schema distinguishes the verified pickup window from personal service hours',()=>{
 const schemas=data(shell('',{origin:canonicalOrigin}));
 assert.deepEqual(schemas.map(s=>s['@type']),['Store','Organization','WebSite']);
 const [store,organization,website]=schemas;
 assert.equal(store.parentOrganization['@id'],organization['@id']);
 assert.equal(website.publisher['@id'],organization['@id']);
 assert.equal(store.name,'Biottos Lädeli');assert.equal(store.telephone,'+41523653658');
 assert.equal(store.address.streetAddress,'Hauptstrasse 90');assert.equal(store.address.postalCode,'8357');
 assert.equal(store.address.addressLocality,'Guntershausen');assert.equal(store.address.addressCountry,'CH');
 const pickup=store.makesOffer.itemOffered;
 assert.equal(store.openingHoursSpecification,undefined);
 assert.equal(pickup['@type'],'Service');
 assert.equal(pickup.name,'Abholung nach Bestätigung');
 assert.equal(pickup.provider['@id'],store['@id']);
 assert.equal(pickup.hoursAvailable[0].opens,'08:00');
 assert.equal(pickup.hoursAvailable[0].closes,'21:00');
 assert.deepEqual(pickup.hoursAvailable[0].dayOfWeek,['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']);
 assert.equal(organization.email,'biottoslaedeli@gmail.com');
 assert.equal(organization.telephone,'+41523653658');
 assert.deepEqual(data(shell('',{origin:canonicalOrigin,status:503})),[]);
});

test('press and both vinegar guides stay discoverable during an upstream outage',()=>run(async get=>{
 const sitemap=await get('/sitemap.xml');
 for(const route of [PRESS_PATH,...Object.values(VINEGAR_GUIDES)]){
  assert.ok(sitemap.html.includes(`<loc>${canonicalOrigin+route}</loc>`));
  const result=await get(route);
  assert.equal(result.status,200,route);
  assert.ok(result.html.includes(`rel="canonical" href="${canonicalOrigin+route}"`));
  assert.equal(meta(result.html,'robots'),undefined,route);
  assert.equal((result.html.match(/<h1[ >]/g)||[]).length,1,route);
  const tail=await get(route+'/',{redirect:'manual'});
  assert.equal(tail.status,301);
  assert.equal(tail.headers.get('location'),route);
 }
 const press=await get(PRESS_PATH);
 for(const report of pressReports){
  assert.ok(press.html.includes(`href="${report.url}"`));
  assert.ok(press.html.includes(`datetime="${report.date}"`));
 }
 for(const [language,route] of Object.entries(VINEGAR_GUIDES)){
  const guide=await get(route);
  assert.ok(guide.html.includes(`<html lang="${language}">`));
  for(const [alternative,location] of Object.entries(VINEGAR_GUIDES)){
   assert.ok(guide.html.includes(`rel="alternate" hreflang="${alternative}" href="${canonicalOrigin+location}"`));
  }
 }
 const keyPath=`/${indexNowKey}.txt`;
 const ownership=await get(keyPath);
 assert.equal(ownership.status,200);
 assert.equal(ownership.html,indexNowKey);
 assert.match(ownership.headers.get('content-type'),/^text\/plain/);
 assert.equal((await get(keyPath,{method:'HEAD'})).html,'');
 assert.ok(!sitemap.html.includes(keyPath));
},{catalog:async()=>{throw new Error('fixture failure');}}));
test('upstream failure remains an error and is never indexable',()=>run(async get=>{
 const result=await get('/sortiment');assert.equal(result.status,500);assert.equal(meta(result.html,'robots'),'noindex');assert.ok(result.html.includes(`rel="canonical" href="${canonicalOrigin}/sortiment"`));
},{catalog:async()=>{throw new Error('fixture failure');}}));

test('pickup and business-gift FAQ is visible and matches its structured data',()=>run(async get=>{
 const {status,html}=await get('/kontakt');
 assert.equal(status,200);
 const faq=data(html).find(schema=>schema['@type']==='FAQPage');
 assert.ok(faq);assert.equal(faq.mainEntity.length,4);
 for(const entry of faq.mainEntity){
  assert.equal(entry['@type'],'Question');
  assert.equal(entry.acceptedAnswer['@type'],'Answer');
  assert.ok(html.includes(entry.name));
  assert.ok(html.includes(entry.acceptedAnswer.text));
 }
 assert.ok(html.includes('Maischhausen'));
 assert.ok(html.includes('052 365 36 58'));
}));

test('temporary upload names never appear as product image alt text',()=>{
 const img={url:'https://cdn.shopify.com/test.jpg',width:900,height:900,altText:'rn-image_picker_lib_temp_12345.jpg'};
 const html=image(img,{title:'Thurgauer Apfelessig'});
 assert.ok(html.includes('alt="Thurgauer Apfelessig"'));assert.ok(!html.includes('image_picker_lib_temp'));
 assert.ok(image({...img,altText:'Birnen-Balsamico 100 ml'},{title:'Birnen-Balsamico'}).includes('alt="Birnen-Balsamico 100 ml"'));
});

test('both umlaut aliases redirect to the canonical domain and preserve path and query',async()=>{
 const app=createApp({origin:canonicalOrigin,store:{catalog:async()=>[],shop:async()=>null}});
 await new Promise(resolve=>app.listen(0,'127.0.0.1',resolve));
 try{
  for(const host of ['xn--biottosldeli-ncb.ch','www.xn--biottosldeli-ncb.ch']){
   const response=await new Promise((resolve,reject)=>{
    const req=httpRequest({hostname:'127.0.0.1',port:app.address().port,path:'/geschenkkoerbe?utm_source=plakat',headers:{Host:host}},res=>{
     res.resume();res.on('end',()=>resolve({status:res.statusCode,location:res.headers.location}));
    });
    req.on('error',reject);req.end();
   });
   assert.equal(response.status,301,host);
   assert.equal(response.location,canonicalOrigin+'/geschenkkoerbe?utm_source=plakat');
  }
 }finally{app.closeAllConnections();await new Promise(resolve=>app.close(resolve));}
});

test('the vinegar category is indexable and filters remain distinct',()=>run(async get=>{
 const dest='/essig-balsamico';
 const page=await get(dest);
 assert.equal(page.status,200);
 assert.equal(meta(page.html,'robots'),undefined);
 assert.ok(page.html.includes('rel="canonical" href="'+canonicalOrigin+dest+'"'));
 assert.ok(page.html.includes('data-card="apfelbalsamico"'));
 assert.ok(!page.html.includes('data-card="birnel"'));
 assert.doesNotMatch(page.html,/class="container page-content shop-catalog"/);
 assert.match((await get('/sortiment')).html,/class="container page-content shop-catalog"/);
 assert.ok((await get('/sitemap.xml')).html.includes('<loc>'+canonicalOrigin+dest+'</loc>'));
 assert.equal(meta((await get('/sortiment?kategorie=Essig%20%26%20Balsamico')).html,'robots'),'noindex');
},{catalog:async()=>[{...normalizedProduct,handle:'apfelbalsamico',productType:'Essig & Balsamico'},{...normalizedProduct,handle:'birnel',productType:'Spezialitäten'}]}));

test('retired gift baskets redirect to current gifts, without sending obsolete variant IDs',()=>run(async get=>{
 for(const handle of ['chli-fii','fein-guet','gross-guet']){
  const old=await get('/produkte/'+handle+'?variant=123&utm_source=brief',{redirect:'manual'});
  assert.equal(old.status,301);
  assert.equal(old.headers.get('location'),'/geschenkkoerbe?utm_source=brief');
 }
 assert.equal((await get('/produkte/birnen-gemischt')).status,404);
}));

test('a returning gift is never redirected over a live product',()=>run(async get=>{
 assert.equal((await get('/produkte/fein-guet',{redirect:'manual'})).status,200);
},{catalog:async()=>[{...normalizedProduct,handle:'fein-guet'}]}));

test('pickup page and home share a store identity, maps link and public contact details',()=>run(async get=>{
 const home=data((await get('/')).html).find(s=>s['@type']==='Store');
 const contact=await get('/kontakt');
 const store=data(contact.html).find(s=>s['@type']==='Store');
 assert.deepEqual(store,home);
 assert.match(store.hasMap,/^https:\/\/www\.google\.com\/maps\/dir\//);
 assert.match(new URL(store.hasMap).searchParams.get('destination'),/Hauptstrasse 90, 8357 Guntershausen/);
 assert.ok(contact.html.includes('id="anfahrt"'));
 assert.ok(contact.html.includes('href="tel:'+store.telephone+'"'));
 assert.ok(contact.html.includes('Abholbestätigung'));
 assert.ok(contact.html.includes('href="/genussreise-maischhausen"'));
}));

test('product pages link to the pickup instructions and the pear profile does not invent an age',()=>run(async get=>{
 const pear=await get('/produkte/birnen-balsamico');
 assert.match(pear.html,/Birä Balsamico/);
 assert.match(pear.html,/href="\/kontakt#anfahrt">kostenlose Abholung bei Aadorf/);
 assert.match(pear.html,/href="\/produkte\/balsamico-duo"/);
 assert.doesNotMatch((await get('/essigakademie/geschmacksatlas')).html,/Zwei Jahre Reifezeit/);
},{catalog:async()=>['birnen-balsamico','balsamico-duo'].map(handle=>({...normalizedProduct,handle}))}));

test('different intents for gift pages and the measured recipe query have distinct answers',()=>run(async get=>{
 const title=page=>page.html.match(/<title>(.*?)<\/title>/)[1];
 assert.notEqual(title(await get('/firmengeschenke')),title(await get('/firmengeschenke-thurgau')));
 const recipe=await get('/blogs/aus-dem-laedeli/nuesslisalat-apfelbalsamico');
 assert.match(meta(recipe.html,'description'),/50 g/);
 assert.match(recipe.html,/Für vier Personen nehmen wir 200 g/);
 const comparison=await get('/blogs/aus-dem-laedeli/apfelessig-oder-apfelbalsamico');
 assert.match(title(comparison),/Apfelessig statt Balsamico/);
}));

test('pickup hours are attached to the pickup service and the shop explains when to call',()=>run(async get=>{
 const contact=await get('/kontakt');
 const store=data(contact.html).find(s=>s['@type']==='Store');
 assert.equal(store.openingHoursSpecification,undefined);
 assert.equal(store.makesOffer.itemOffered['@id'],canonicalOrigin+'/kontakt#abholung');
 assert.match(contact.html,/<p id="abholung">Bestell online/);
 assert.match(contact.html,/persönliche Beratung im Lädeli/);
 assert.match(contact.html,/Ruf vor deinem Besuch kurz an/);
}));
