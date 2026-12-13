import test from 'node:test';
import assert from 'node:assert/strict';
import { home,productPage } from '../src/render.js';
import { catalogProduct } from './fixtures.js';
const p={...catalogProduct,images:[],featuredImage:null,availableForSale:true,handle:'apfelbalsamico',title:'Apfelbalsamico',description:'Langer alter ungelenker Fliesstext',variants:[
 {id:'gid://shopify/ProductVariant/100',title:'100ml',availableForSale:true,price:{amount:'9.90',currencyCode:'CHF'}},
 {id:'gid://shopify/ProductVariant/250',title:'250ml',availableForSale:true,price:{amount:'19.90',currencyCode:'CHF'}},
 {id:'gid://shopify/ProductVariant/500',title:'500ml',availableForSale:false,price:{amount:'36.90',currencyCode:'CHF'}}
]};
test('Marktlink hat ein Ziel, die Presse hat zwei Original-Links und das Foto lädt als lokaler Web-Asset',()=>{
 const old=Date.now;Date.now=()=>Date.parse('2026-12-12T08:00:00+01:00');
 try{
  const html=home([p]);
  assert.match(html,/href="#weihnachtsmarkt-aadorf"/);
  assert.match(html,/id="weihnachtsmarkt-aadorf"/);
  assert.match(html,/Bekannt aus der Zeitung/);
  assert.match(html,/href="https:\/\/www.thurgauerzeitung.ch\//);
  assert.match(html,/<time datetime="2026-12-11">11\. Dezember 2026<\/time>/);
  assert.match(html,/<time datetime="2026-12-10">10\. Dezember 2026<\/time>/);
  assert.match(html,/id="presse"[\s\S]*?biottos-josef-apfel-720\.webp/);
  assert.match(html,/Auch im Tagblatt/);
  assert.match(html,/presse-josef-zwei-flaschen\.jpg[\s\S]*?Aus 33 Apfelsorten entsteht Thurgauer Balsamico/);
  assert.equal((html.match(/class="bt-press-story /g)||[]).length,2);
  assert.match(html,/href="https:\/\/www.tagblatt.ch\//);
  assert.match(html,/href="https:\/\/elgger-zeitung.ch\//);
  assert.match(html,/esencia-de-manzana-original\.webp/);
  assert.match(html,/variant=250#bestellen/);
  Date.now=()=>Date.parse('2026-12-12T20:01:00+01:00');
  assert.doesNotMatch(home([p]),/id="weihnachtsmarkt-aadorf"/);
 }finally{Date.now=old;}
});
test('Produktseite verlinkt genau die angebotenen Varianten und markiert die aktive Variante',()=>{
 const html=productPage(p,p.variants[1]);
 assert.match(html,/variant=250#bestellen" aria-current="true"/);
 assert.match(html,/variant=100#bestellen"/);
 assert.doesNotMatch(html,/variant=500#bestellen/);
 assert.match(html,/value="250"[^>]* selected/);
 assert.match(html,/id="bestellen"/);
 assert.match(html,/Was in unserem Balsamico wirklich steckt/);
 assert.match(html,/Ein paar Tropfen zum Schluss/);
 assert.doesNotMatch(html,/Langer alter ungelenker Fliesstext/);
});
