import test from 'node:test';
import assert from 'node:assert/strict';
import {listing} from '../src/render.js';
import {normalizedProduct} from './fixtures.js';

test('Saisonales list shows Shopify products with a case-insensitive seasonal tag',()=>{
 const seasonal={...normalizedProduct,title:'Herbstsaft',tags:['sAiSoNaL']};
 const regular={...normalizedProduct,title:'Apfelsaft',tags:[]};
 const html=listing([seasonal,regular],{seasonal:true});
 assert.match(html,/<h1>Saisonales<\/h1>/);
 assert.match(html,/Herbstsaft/);
 assert.doesNotMatch(html,/Apfelsaft/);
 assert.match(html,/href="\/saisonales" aria-current="page">Saisonales<\/a>/);
});

test('Saisonales offers the full assortment when no seasonal products are available',()=>{
 const html=listing([normalizedProduct],{seasonal:true});
 assert.match(html,/Entdecke bis dahin die Spezialitäten aus unserem Sortiment/);
 assert.doesNotMatch(html,/Testprodukt/);
});

test('seasonal baskets and flagship vinegar are reachable even if Shopify has no matching tag or type',()=>{
 const basket={...normalizedProduct,handle:'thurgauer-festtags-harass',title:'Thurgauer Festtags-Harass',tags:[]};
 const balsamico={...normalizedProduct,handle:'apfelbalsamico',title:'Apfelbalsamico',productType:''};
 assert.match(listing([basket],{seasonal:true}),/data-card="thurgauer-festtags-harass"/);
 assert.match(listing([balsamico],{category:'Essig & Balsamico'}),/data-card="apfelbalsamico"/);
});
