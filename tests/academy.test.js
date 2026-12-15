import assert from 'node:assert/strict';
import {once} from 'node:events';
import test from 'node:test';
import {createApp} from '../src/server.js';
import {academyOverrides,mergeAcademyContent} from '../src/academy/content.js';
import {academyRoutes,academySeeds} from '../src/academy/view.js';
import {normalizedProduct} from './fixtures.js';

const htmlPage = entries => ({body:`<p>BIOTTOS-ACADEMY-V1:${Buffer.from(JSON.stringify(entries)).toString('base64url')}</p>`});

test('Shopify editorial imports retain valid Unicode and reject corrupt, duplicate or unsafe records', () => {
  const revised = {...academySeeds.lexicon[0],title:'Essig aus Äpfeln'};
  const valid = academyOverrides({lexicon:htmlPage([revised]),profiles:htmlPage([])});
  assert.equal(valid.lexicon[0].title,'Essig aus Äpfeln');
  assert.deepEqual(valid.profiles,[]);
  assert.equal(mergeAcademyContent(academySeeds,valid).lexicon.length,academySeeds.lexicon.length);
  const invalid = {...revised,sources:[{title:'Ungültiger Quellenlink',url:'javascript:void(0)'}]};
  assert.deepEqual(academyOverrides({lexicon:htmlPage([invalid])}),{});
  assert.deepEqual(academyOverrides({lexicon:htmlPage([revised,revised])}),{});
  assert.deepEqual(academyOverrides({lexicon:{body:'BIOTTOS-ACADEMY-V1:ab_cd'}}),{});
});

test('the academy renders canonicals, crawled entries, live Shopify variants and scoped local-photo CSP', async t => {
  const baseVariant = normalizedProduct.variants[0];
  const product = {...normalizedProduct,handle:'apfelbalsamico',title:'Apfelbalsamico im Test',variants:[
    {...baseVariant,title:'100ml',price:{amount:'9.99',currencyCode:'CHF'}},
    {...baseVariant,id:'gid://shopify/ProductVariant/2',title:'250ml',availableForSale:false},
    {...baseVariant,id:'gid://shopify/ProductVariant/3',title:'500ml',price:{amount:'0',currencyCode:'CHF'}},
  ]};
  const extra = {...academySeeds.lexicon[0],slug:'bessere-essigfrage',title:'Fachfrage im Test'};
  const app = createApp({origin:'https://biottoslaedeli.ch',store:{catalog:async()=>[product],shop:async()=>null,academyContent:async()=>({lexicon:[extra]})}});
  app.listen(0,'127.0.0.1');
  await once(app,'listening');
  t.after(()=>{app.closeAllConnections();app.close();});
  const get=path=>fetch(`http://127.0.0.1:${app.address().port}${path}`,{redirect:'manual'});

  const routes = academyRoutes();
  assert.equal(routes.length,new Set(routes).size);
  for (const path of routes) {
    const response = await get(path);
    assert.equal(response.status,200,path);
    const html=await response.text();
    assert.ok(html.includes(`<link rel="canonical" href="https://biottoslaedeli.ch${path}">`),path);
    assert.equal((html.match(/<h1[ >]/g)||[]).length,1,path);
  }
  const home = await get('/essigakademie');
  const homeHtml = await home.text();
  assert.match(homeHtml,/Apfelbalsamico im Test/);
  assert.match(homeHtml,/CHF 9\.99/);
  assert.match(homeHtml,/<option value="1"[^>]*data-available="true"[^>]*selected/);
  assert.doesNotMatch(homeHtml,/<option value="[23]"[^>]*(?:data-available="true"|selected)/);
  assert.doesNotMatch(homeHtml,/name="id" type="hidden" value="[23]"|CHF 0\.00/);
  assert.doesNotMatch(home.headers.get('content-security-policy'),/blob:/);
  assert.match((await get('/essigakademie/degustationsbuch')).headers.get('content-security-policy'),/img-src 'self' blob:/);
  const finder = await (await get('/essigakademie/essigfinder?dish=fish&use=season&gericht-finden=1')).text();
  assert.match(finder,/<meta name="robots" content="noindex">/);
  assert.match(finder,/<h2 id="ac-finder-result">Reisessig<\/h2>/);
  assert.doesNotMatch(finder,/Apfelbalsamico im Test/);
  const missing = await get('/essigakademie/lexikon/unbekannt');
  assert.equal(missing.status,404);
  assert.equal((await get('/pages/essigakademie')).headers.get('location'),'/essigakademie');
  const sitemap = await (await get('/sitemap.xml')).text();
  assert.ok(sitemap.includes('/essigakademie/lexikon/bessere-essigfrage'));
  assert.equal((await get('/essigakademie/lexikon/bessere-essigfrage')).status,200);
});
