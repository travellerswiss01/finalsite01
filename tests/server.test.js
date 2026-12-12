import test from 'node:test';import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createApp,readCartCookie} from '../src/server.js';import {normalizedProduct,cartFixture} from './fixtures.js';
async function run(fn,overrides={}){let mutations=[];const store={catalog:async()=>[normalizedProduct],shop:async()=>null,cart:async id=>id?cartFixture():null,mutateCart:async(action,id,input)=>{mutations.push({action,id,input});return{cart:cartFixture(),warnings:[]};},...overrides};const app=createApp({store});await new Promise(r=>app.listen(0,'127.0.0.1',r));const origin=`http://127.0.0.1:${app.address().port}`;try{await fn({origin,mutations});}finally{app.closeAllConnections();await new Promise(r=>app.close(r));}}
test('product metadata is rendered server-side and invalid handles return 404',()=>run(async({origin})=>{const response=await fetch(origin+'/produkte/test-produkt');assert.equal(response.status,200);const html=await response.text();assert.ok(html.includes('Testprodukt'));assert.ok(html.includes('application/ld+json'));assert.ok(html.includes('8.50'));assert.equal((await fetch(origin+'/produkte/missing')).status,404);}));
test('API stores cart secret only in HttpOnly cookie and returns safe cart',()=>run(async({origin,mutations})=>{const response=await fetch(origin+'/api/cart/add',{method:'POST',headers:{'Content-Type':'application/json',Origin:origin},body:JSON.stringify({variantId:'gid://shopify/ProductVariant/1',quantity:1})});assert.equal(response.status,200);assert.match(response.headers.get('set-cookie'),/HttpOnly/);assert.match(response.headers.get('set-cookie'),/SameSite=Lax/);assert.ok(!('id' in (await response.json()).cart));assert.equal(mutations[0].action,'create');}));
test('rejects cross-origin mutations, invalid amounts and form-post CSRF',()=>run(async({origin,mutations})=>{const send=(body,headers)=>fetch(origin+'/api/cart/add',{method:'POST',headers,body:JSON.stringify(body)});assert.equal((await send({variantId:'gid://shopify/ProductVariant/1',quantity:1},{'Content-Type':'application/json',Origin:'https://attacker.example'})).status,403);assert.equal((await send({variantId:'gid://shopify/ProductVariant/1',quantity:-1},{'Content-Type':'application/json',Origin:origin})).status,400);assert.equal((await send({},{'Content-Type':'text/plain'})).status,415);assert.equal(mutations.length,0);}));
test('cart checkout uses Shopify generated URL and empty cart cannot checkout',()=>run(async({origin})=>{let response=await fetch(origin+'/api/cart/checkout',{method:'POST',headers:{'Content-Type':'application/json',Origin:origin},body:'{}'});assert.equal(response.status,422);response=await fetch(origin+'/api/cart/checkout',{method:'POST',headers:{'Content-Type':'application/json',Origin:origin,Cookie:'biottos_cart='+encodeURIComponent(cartFixture().id)},body:'{}'});assert.equal(response.status,200);assert.equal((await response.json()).checkoutUrl,cartFixture().checkoutUrl);}));
test('cart updates batch distinct line quantities and retain legacy updates',()=>run(async({origin,mutations})=>{
 const lineId=cartFixture().lines.nodes[0].id;
 const send=body=>fetch(origin+'/api/cart/update',{method:'POST',headers:{'Content-Type':'application/json',Origin:origin,Cookie:'biottos_cart='+encodeURIComponent(cartFixture().id)},body:JSON.stringify(body)});
 const batch=[{id:lineId,quantity:10},{id:'gid://shopify/CartLine/second',quantity:20}];
 assert.equal((await send({lines:batch})).status,200);
 assert.equal((await send({lineId,quantity:20})).status,200);
 for(const body of [{lines:[]},{lines:{}},{lines:[batch[0],batch[0]]},{lines:[{id:lineId,quantity:0}]},{lines:[{id:'unknown',quantity:1}]}]){
  assert.equal((await send(body)).status,400);
 }
 assert.deepEqual(mutations.map(mutation=>[mutation.action,mutation.input]),[
  ['update',{lines:batch}],['update',{lines:[{id:lineId,quantity:20}]}]
 ]);
}));
test('stock verification only checks distinct published variants and returns the quantity Shopify accepted',async()=>{
 const checked=[];
 const merchandiseId=normalizedProduct.variants[0].id;
 const line={merchandiseId,quantity:20};
 await run(async({origin,mutations})=>{
  const send=(lines,requestOrigin=origin)=>fetch(origin+'/api/cart/validate-quantities',{method:'POST',
   headers:{'Content-Type':'application/json',Origin:requestOrigin,Cookie:'biottos_cart='+encodeURIComponent(cartFixture().id)},
   body:JSON.stringify({lines})});
  assert.equal((await send([line],'https://unrelated.example')).status,403);
  assert.equal((await send([line,line])).status,400);
  assert.equal((await send([{merchandiseId:'gid://shopify/ProductVariant/999',quantity:20}])).status,422);
  const response=await send([line]);
  assert.equal(response.status,200);
  assert.equal(response.headers.get('set-cookie'),null);
  const result=await response.json();
  assert.deepEqual(result.lines,[{merchandiseId,quantity:3}]);
  assert.equal(result.warnings[0].code,'MERCHANDISE_NOT_ENOUGH_STOCK');
  assert.equal(result.warnings[0].target,merchandiseId);
  assert.deepEqual(checked,[[line]]);
  assert.equal(mutations.length,0);
 },{validateCartQuantities:async lines=>{checked.push(lines);return [{merchandiseId,quantity:3}];}});
});
test('search, categories and sitemap contain real product routes',()=>run(async({origin})=>{const html=await(await fetch(origin+'/suche?q=Testprodukt')).text();assert.ok(html.includes('1 Produkt'));const sitemap=await(await fetch(origin+'/sitemap.xml')).text();assert.ok(sitemap.includes('/produkte/test-produkt'));assert.ok(!sitemap.includes('/warenkorb'));}));
test('invalid cookie cannot crash the cart endpoint',()=>{assert.equal(readCartCookie('biottos_cart=%'),null);assert.equal(readCartCookie('biottos_cart=other'),null);assert.equal(readCartCookie('biottos_cart='+encodeURIComponent(cartFixture().id)),cartFixture().id);});

test('imagefilm supports byte ranges, seeking and HEAD without downloading the whole video',()=>run(async({origin})=>{
 const url=origin+'/assets/imagefilm.mp4';
 const head=await fetch(url,{method:'HEAD'});assert.equal(head.status,200);assert.equal(head.headers.get('content-type'),'video/mp4');assert.equal(head.headers.get('accept-ranges'),'bytes');const size=Number(head.headers.get('content-length'));assert.ok(size>1000);
 const first=await fetch(url,{headers:{Range:'bytes=0-31'}});assert.equal(first.status,206);assert.equal(first.headers.get('content-range'),`bytes 0-31/${size}`);assert.equal((await first.arrayBuffer()).byteLength,32);
 const suffix=await fetch(url,{headers:{Range:'bytes=-16'}});assert.equal(suffix.status,206);assert.equal((await suffix.arrayBuffer()).byteLength,16);
 for(const range of ['bytes=-0',`bytes=${size}-`,'bytes=30-10','bytes=0-1,3-4'])assert.equal((await fetch(url,{headers:{Range:range}})).status,416);
}));

test('serves styles, scripts and original images with correct MIME types',()=>run(async({origin})=>{for(const [file,type] of [['base.css','text/css'],['app.js','text/javascript'],['logo.png','image/png'],['hero.jpg','image/jpeg'],['suessmost-3-liter.webp','image/webp'],['lucia-kocht.jpg','image/jpeg'],['lucia-salate.webp','image/webp'],['lucia-hero-banner.webp','image/webp'],['firmen-geschenke.webp','image/webp'],['geschenk-auswahl.webp','image/webp'],['troepfli-heimat.webp','image/webp'],['essig-liegend.webp','image/webp'],['essig-original.webp','image/webp'],['essig-birnen.webp','image/webp'],['essig-balsamico.webp','image/webp'],['essig-himbeer.webp','image/webp'],['essig-holunder.webp','image/webp'],['essig-kirschen-birnen.webp','image/webp'],['essig-kirsch.webp','image/webp'],['saison-aepfel.webp','image/webp'],...Array.from({length:7},(_,i)=>[`lucia-menu-${i+1}.webp`,'image/webp'])]){const response=await fetch(origin+'/assets/'+file);assert.equal(response.status,200,file);assert.ok(response.headers.get('content-type').startsWith(type));assert.ok((await response.arrayBuffer()).byteLength>0);}assert.equal((await fetch(origin+'/assets/missing.css')).status,404);}));

test('serverless adapter accepts a body already parsed by the platform',async()=>{
 const app=createApp({store:{catalog:async()=>[normalizedProduct],mutateCart:async()=>({cart:cartFixture(),warnings:[]})}});
 const handler=app.listeners('request')[0];
 const server=createServer((req,res)=>{req.body={variantId:'gid://shopify/ProductVariant/1',quantity:1};handler(req,res);});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 try{const response=await fetch(`http://127.0.0.1:${server.address().port}/api/cart/add`,{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});assert.equal(response.status,200);assert.equal((await response.json()).cart.totalQuantity,1);}finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}
});

// Render terminates TLS at its proxy; the Node server receives HTTP behind HTTPS.
test('accepts same-origin HTTPS cart requests behind Render proxy',async()=>{
 const store={catalog:async()=>[normalizedProduct],shop:async()=>null,cart:async()=>null,mutateCart:async()=>({cart:cartFixture(),warnings:[]})};
 const app=createApp({store,origin:''});
 await new Promise(resolve=>app.listen(0,'127.0.0.1',resolve));
 const base='http://127.0.0.1:'+app.address().port;
 try{
  const headers={'Content-Type':'application/json','X-Forwarded-Proto':'https',Origin:'https://127.0.0.1:'+app.address().port};
  const body=JSON.stringify({variantId:'gid://shopify/ProductVariant/1',quantity:1});
  const accepted=await fetch(base+'/api/cart/add',{method:'POST',headers,body});
  assert.equal(accepted.status,200);
  assert.match(accepted.headers.get('set-cookie')||'',/; Secure(?:;|$)/);
  const rejected=await fetch(base+'/api/cart/add',{method:'POST',headers:{...headers,Origin:'https://attacker.example'},body});
  assert.equal(rejected.status,403);
  const crossSite=await fetch(base+'/api/cart/add',{method:'POST',headers:{...headers,'Sec-Fetch-Site':'cross-site'},body});
  assert.equal(crossSite.status,403);
 }finally{app.closeAllConnections();await new Promise(resolve=>app.close(resolve));}
});


test('uses the request host for cart checks while keeping the configured canonical origin',async()=>{
 const store={catalog:async()=>[normalizedProduct],shop:async()=>null,cart:async()=>null,mutateCart:async()=>({cart:cartFixture(),warnings:[]})};
 const app=createApp({store,origin:'https://canonical.example'});
 const handler=app.listeners('request')[0];
 const server=createServer((req,res)=>{req.headers.host='alias.example';handler(req,res);});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const base='http://127.0.0.1:'+server.address().port;
 try{
  const headers={'Content-Type':'application/json','X-Forwarded-Proto':'https',Origin:'https://alias.example'};
  const body=JSON.stringify({variantId:'gid://shopify/ProductVariant/1',quantity:1});
  const accepted=await fetch(base+'/api/cart/add',{method:'POST',headers,body});
  assert.equal(accepted.status,200);
  assert.match(accepted.headers.get('set-cookie')||'',/; Secure(?:;|$)/);
  const rejected=await fetch(base+'/api/cart/add',{method:'POST',headers:{...headers,Origin:'https://attacker.example'},body});
  assert.equal(rejected.status,403);
  const crossSite=await fetch(base+'/api/cart/add',{method:'POST',headers:{...headers,'Sec-Fetch-Site':'cross-site'},body});
  assert.equal(crossSite.status,403);
  const page=await fetch(base+'/',{headers:{'X-Forwarded-Proto':'https'}});
  assert.equal(page.status,200);
  assert.match(await page.text(),/rel="canonical" href="https:\/\/canonical\.example\//);
 }finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}
});

test('product SEO fields from Shopify update metadata without replacing the product name',()=>run(async({origin})=>{
 const response=await fetch(origin+'/produkte/test-produkt');
 const html=await response.text();
 assert.match(html,/<title>Ein Such-Titel \| Biottos Lädeli<\/title>/);
 assert.match(html,/<meta name="description" content="Äpfel &amp; Birnen">/);
 assert.match(html,/<h1[^>]*>Testprodukt<\/h1>/);
 assert.match(html,/<link rel="canonical" href="[^"]+\/produkte\/test-produkt">/);
},{catalog:async()=>[{...normalizedProduct,seo:{title:'Ein Such-Titel | Biottos Lädeli',description:'Äpfel & Birnen'}}]}));
