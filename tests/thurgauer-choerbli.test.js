import test from 'node:test';
import assert from 'node:assert/strict';
import {home,listing} from '../src/render.js';
import {existsSync} from 'node:fs';
test('Chörbli presents the confirmed contents with both original photo sizes, without a false checkout action',()=>{
 for(const html of [home([]),listing([],{gifts:true})]){
  const box=html.match(/<section [^>]*id="thurgauer-choerbli"[\s\S]*?<\/section>/)?.[0]||'';
  assert.match(box,/Thurgauer Birnenweggen/);
  assert.match(box,/Birä Balsamico<\/strong><small>100 ml/);
  assert.match(box,/Öpfelbalsamico<\/strong><small>100 ml/);
  assert.match(box,/Tomatensauce<\/strong><small>250 ml/);
  assert.match(box,/Noch nicht online bestellbar/);
  assert.doesNotMatch(box,/mailto:/);
  assert.doesNotMatch(box,/CHF|data-buy-form/);
  for(const size of [520,920]){
   assert.match(box,new RegExp('thurgauer-choerbli-'+size+'\\.webp'));
   assert.ok(existsSync(new URL('../public/assets/thurgauer-choerbli-'+size+'.webp',import.meta.url)));
  }
 }
 assert.doesNotMatch(listing([],{gifts:false}),/id="thurgauer-choerbli"/);
});

test('Chörbli links to exact Shopify sizes and uses the cart only for a configured basket',()=>{
 const v=(id,title)=>({id:'gid://shopify/ProductVariant/'+id,title,availableForSale:true,price:{amount:'9.90',currencyCode:'CHF'}});
 const p=(handle,variants)=>({id:'gid://shopify/Product/11',handle,title:handle,productType:'Spezialitäten',images:[],availableForSale:true,variants});
 const items=[p('birnenweggen',[v('11','Default Title')]),p('birnen-balsamico',[v('21','250ml'),v('22','100ml')]),p('apfelbalsamico',[v('31','100ml')]),p('tomatensauce',[v('41','500 ml')])];
 const card=home(items).match(/<section [^>]*id="thurgauer-choerbli"[\s\S]*?<\/section>/)[0];
 assert.match(card,/href="\/produkte\/birnenweggen"/);
 assert.match(card,/href="\/produkte\/birnen-balsamico\?variant=22"/);
 assert.match(card,/href="\/produkte\/apfelbalsamico\?variant=31"/);
 assert.doesNotMatch(card,/href="\/produkte\/tomatensauce/);
 assert.doesNotMatch(card,/mailto:/);
 items.push(p('thurgauer-choerbli',[v('51','Default Title')]));
 const ready=home(items);
 assert.match(ready,/https:\/\/biottoslaedeli\.myshopify\.com\/cart\/add\?id=51&amp;quantity=1&amp;return_to=%2Fcart/);
 assert.match(ready,/Chörbli in den Warenkorb/);
});
