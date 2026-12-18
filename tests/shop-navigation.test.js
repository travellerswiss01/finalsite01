import test from 'node:test';
import assert from 'node:assert/strict';
import {home,listing,shell} from '../src/render.js';
import {BUSINESS_PATH,discoveryPages} from '../src/discovery-pages.js';
import {normalizedProduct} from './fixtures.js';

const products=['apfelessig','sussmost','birnen-balsamico','apfelbalsamico','balsamico-duo'].map((handle,i)=>({
 ...normalizedProduct,handle,title:handle,description:'',
 productType:['Essig & Balsamico','Säfte','Essig & Balsamico','','Geschenksets'][i],
 variants:[{...normalizedProduct.variants[0],title:'100 ml',id:'gid://shopify/ProductVariant/'+(100+i)}]
}));
const handles=html=>Array.from(html.matchAll(/data-card="([^"]+)"/g),m=>m[1]);

test('Shop is available beside the cart without opening a menu, including on inner pages',()=>{
 for(const path of ['/','/sortiment','/produkte/apfelbalsamico','/essigakademie',BUSINESS_PATH]){
  const html=shell('',{path});
  const actions=html.split('<div class="header-actions">')[1].split('</header>')[0];
  assert.match(actions,/class="shop-link" href="\/sortiment"[^>]*>Shop<\/a><a class="icon-link cart-link"/);
  assert.equal(actions.includes('aria-current="page"'),path==='/sortiment');
  assert.ok(html.includes('Shop – alle Produkte'));
  assert.ok(html.includes('href="/suche"'));
  for(const menu of ['mobile-nav','desktop-nav']){
   const nav=html.split('class="'+menu+'"')[1].split('<div class="header-actions">')[0].split('<nav class="desktop-nav"')[0];
   for(const href of ['/geschenkkoerbe','/essigakademie',BUSINESS_PATH,'/kochservice','/garten','/ueber-uns','/kontakt','/blogs/aus-dem-laedeli','/saisonales'])
    assert.ok(nav.includes('href="'+href+'"'),menu+' '+href);
  }
 }
});

test('lead with the individual apple balsamico without mutating the Shopify catalogue',()=>{
 const snapshot=structuredClone(products);
 const expected=['apfelbalsamico','apfelessig','sussmost','birnen-balsamico','balsamico-duo'];
 assert.deepEqual(handles(listing(products)),expected);
 assert.deepEqual(handles(listing(products,{search:true})),expected);
 assert.deepEqual(handles(listing(products.filter(p=>p.handle!=='apfelbalsamico'))),expected.slice(1));
 assert.deepEqual(handles(home(products)).slice(0,3),['apfelbalsamico','apfelessig','birnen-balsamico']);
 assert.match(listing(products),/href="\/produkte\/apfelbalsamico\?variant=103"/);
 assert.deepEqual(products,snapshot);
});

test('filters and gift selections only show matching results',()=>{
 assert.deepEqual(handles(listing(products,{category:'Essig & Balsamico'})),['apfelbalsamico','apfelessig','birnen-balsamico']);
 assert.deepEqual(handles(listing(products,{category:'Säfte'}).split('</section>')[0]),['sussmost']);
 assert.deepEqual(handles(listing(products,{q:'birnen'})),['birnen-balsamico']);
 assert.deepEqual(handles(listing(products,{q:'unbekannt'})),[]);
 assert.deepEqual(handles(listing(products,{gifts:true})),['balsamico-duo']);
 assert.match(listing(products,{q:'birnen'}),/class="shop-filters" open/);
 assert.match(listing(products),/<details class="shop-filters">/);
});

test('business visitors can choose between gifts and a tasting without signing in',()=>{
 const {content}=discoveryPages[BUSINESS_PATH];
 for(const link of ['/firmengeschenke','/geschenk-konfigurator','/produkte/apfelbalsamico','/produkte/apfelessig','/kontakt'])
  assert.ok(content.includes('href="'+link+'"'));
 assert.equal(content.match(/href="mailto:/g).length,2);
});

test('mobile menu includes the search form, four disclosure groups and direct links without scripts',()=>{
 const html=shell('',{path:'/produkte/apfelbalsamico'});
 const menu=html.split('<details class="mobile-nav">')[1].split('<a class="brand"')[0];
 assert.match(menu,/aria-label="Hauptmenü"/);
 assert.match(menu,/href="\/" aria-label="Biottos Lädeli – Startseite"><img src="\/assets\/logo-740.webp"/);
 assert.match(menu,/data-nav-close aria-label="Menü schliessen"/);
 assert.match(menu,/role="search" action="\/suche" method="get"/);
 assert.match(menu,/type="search" name="q"/);
 const nav=menu.split('<nav aria-label="Hauptmenü">')[1].split('</nav>')[0];
 assert.deepEqual([...nav.matchAll(/<details name="mobile-sections"><summary>([^<]+)</g)].map(m=>m[1].trim()),
  ['Shop','Geschenke','Essigakademie','Hof &amp; Lädeli']);
 const rows=nav.replace(/<details [^>]*><summary>([^<]+)[\s\S]*?<\/details>/g,'$1');
 assert.deepEqual([...rows.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(m=>m[1].replace(/<[^>]*>/g,'').trim()),
  ['Shop','Apfelbalsamico','Geschenke','Essigakademie','Firmen &amp; Gastronomie','Hof &amp; Lädeli','Über uns','Kontakt']);
 assert.match(rows,/href="\/produkte\/apfelbalsamico" class="bt-menu-apple" aria-current="page"/);
 for(const dest of ['/sortiment','/geschenk-konfigurator','/firmengeschenke','/essigakademie/essigfinder','/essigakademie/weltkarte']){
  assert.ok(nav.includes('href="'+dest+'"'),dest);
 }
 assert.match(menu,/data-account-window target="_blank" rel="noopener noreferrer"/);
 assert.match(menu,/data-cart-open [^>]*aria-controls="CartDrawer"/);
 assert.match(menu,/Warenkorb<span data-cart-count hidden>0<\/span>/);
});

test('horizontal navigation mirrors the mobile groups and keeps the golden apple link on product pages',()=>{
 const html=shell('',{path:'/produkte/apfelbalsamico'});
 const desktop=html.split('<nav class="desktop-nav"')[1].split('</nav>')[0];
 const mobile=html.split('<details class="mobile-nav">')[1].split('<nav aria-label="Hauptmenü">')[1].split('</nav>')[0];
 const targets=nav=>[...nav.matchAll(/<a href="([^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual(targets(desktop),targets(mobile));
 assert.deepEqual([...desktop.matchAll(/<details class="nav-dropdown" name="desktop-sections"><summary>([^<]+)</g)].map(m=>m[1].trim()),
  ['Shop','Geschenke','Essigakademie','Hof &amp; Lädeli']);
 assert.equal(desktop.match(/<ul class="dropdown">/g).length,4);
 assert.match(desktop,/href="\/produkte\/apfelbalsamico" class="bt-menu-apple" aria-current="page">Apfelbalsamico <svg aria-hidden="true"/);
 assert.match(desktop,/href="\/sortiment">Shop – alle Produkte/);
 assert.doesNotMatch(desktop,/academy-nav-link/);
});
