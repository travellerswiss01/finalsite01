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
  assert.match(box,/mailto:biottoslaedeli@gmail.com/);
  assert.doesNotMatch(box,/CHF|data-buy-form/);
  for(const size of [520,920]){
   assert.match(box,new RegExp('thurgauer-choerbli-'+size+'\\.webp'));
   assert.ok(existsSync(new URL('../public/assets/thurgauer-choerbli-'+size+'.webp',import.meta.url)));
  }
 }
 assert.doesNotMatch(listing([],{gifts:false}),/id="thurgauer-choerbli"/);
});
