import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import {cartVariantId} from '../public/assets/cart-fallback.js';
import {clampQuantity,previewCart,quantityBounds} from '../public/assets/cart-quantity.js';
import {cartFixture} from './fixtures.js';

const script=readFileSync(new URL('../public/assets/app.js',import.meta.url),'utf8').replace(/^import [^\n]+\n/gm,'');
const ok=data=>({ok:true,json:async()=>data});

function setup(){
 const clicks=[],reads=[],navigations=[];
 const drawer={addEventListener(){},showModal(){this.open=true;}};
 const error={};
 const area={setAttribute(name,value){this[name]=value;},querySelectorAll:()=>[]};
 const document={
  body:{style:{}},
  getElementById:id=>({CartDrawer:drawer,CartError:error})[id],
  querySelector:()=>null,
  querySelectorAll:selector=>selector.startsWith('[data-cart-content]')?[area]:[],
  addEventListener(type,fn){if(type==='click')clicks.push(fn);}
 };
 const click=selector=>{
  const target={closest:value=>value===selector?target:null};
  return Promise.all(clicks.map(fn=>fn({target,button:0,preventDefault(){}})));
 };
 const fetch=async path=>{
  if(path==='/api/cart/checkout')return ok({checkoutUrl:cartFixture().checkoutUrl});
  assert.equal(path,'/api/cart');
  const read=Promise.withResolvers();
  reads.push(read);
  return read.promise;
 };
 vm.runInNewContext(script,{document,fetch,clearTimeout,location:{assign:url=>navigations.push(url)},
  cartVariantId,createFallbackCart:()=>({active:false}),clampQuantity,previewCart,quantityBounds});
 return {click,reads,navigations,area,drawer,error};
}

test('opening the drawer during page load lets the first checkout click through',async()=>{
 const {click,reads,navigations,area}=setup();
 const opening=click('[data-cart-open]');
 assert.equal(reads.length,1,'reuse the pending cart read');
 reads[0].resolve(ok({cart:cartFixture()}));
 await opening;
 assert.match(area.innerHTML,/data-checkout/);
 assert.equal(area['aria-busy'],'false');
 await click('[data-checkout]');
 assert.deepEqual(navigations,[cartFixture().checkoutUrl]);
});

test('a failed first load can be retried on reopening the drawer',async()=>{
 const {click,reads,area,drawer,error}=setup();
 const opening=click('[data-cart-open]');
 assert.equal(reads.length,1);
 reads[0].reject(new Error('Offline'));
 await opening;
 assert.equal(error.textContent,'Offline');
 drawer.open=false;
 const retry=click('[data-cart-open]');
 assert.equal(reads.length,2);
 reads[1].resolve(ok({cart:cartFixture()}));
 await retry;
 assert.match(area.innerHTML,/data-checkout/);
});
