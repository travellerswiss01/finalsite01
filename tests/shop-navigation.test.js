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
