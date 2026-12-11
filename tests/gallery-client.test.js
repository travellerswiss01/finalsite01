import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import {cartVariantId,createFallbackCart,shopifyCartUrl} from '../public/assets/cart-fallback.js';
import {clampQuantity,previewCart,quantityBounds} from '../public/assets/cart-quantity.js';

const script=readFileSync(new URL('../public/assets/app.js',import.meta.url),'utf8').replace(/^import [^\n]+\n/gm,'');

function setup({largeAvailable=true}={}){
 const callbacks={};
 const document={
  baseURI:'https://example.test/produkte/apfelbalsamico',
  getElementById:()=>null,querySelector:()=>null,querySelectorAll:()=>[],
  addEventListener(type,listener){(callbacks[type]??=[]).push(listener);}
 };
 vm.runInNewContext(script,{document,URL,CustomEvent,cartVariantId,createFallbackCart,shopifyCartUrl,clampQuantity,previewCart,quantityBounds,fetch:async()=>({ok:true,json:async()=>({cart:null})})});
 const dispatch=(type,target,detail)=>callbacks[type].forEach(fn=>fn({target,detail,preventDefault(){}}));
 const node=()=>({dataset:{},attrs:{},removeAttribute(name){delete this.attrs[name];},setAttribute(name,value){this.attrs[name]=value;}});
 const price=node(),button=node(),caption=node(),note=node(),image=node(),full=node();
 const sizes=['100 ml','250 ml','500 ml'];
 const options=sizes.map((size,index)=>({value:String(index),disabled:index===2&&!largeAvailable,
  dataset:{gallerySize:size,available:String(index<2||largeAvailable),price:['CHF 9.90','CHF 19.90','CHF 36.90'][index]}}));
 const form={querySelector:()=>button};
 const select={
  value:'0',options,get selectedOptions(){return [options[Number(this.value)]];},
  closest:selector=>({'.product-detail':root,form})[selector],
  matches:selector=>selector==='[data-variant-select]',
  dispatchEvent:event=>dispatch('change',select,event.detail)
 };
 const root={querySelector:selector=>({'[data-variant-select]':select,'[data-price]':price,'[data-product-gallery]':gallery})[selector]};
 const photos=[['100 ml','Vorderseite'],['500 ml','Vorderseite'],['500 ml','Rückseite']].map(([size,angle],index)=>({
  ...node(),dataset:{gallerySize:size,galleryLabel:size+' · '+angle,galleryImage:'/photos/'+index,galleryAlt:size+' '+angle},
  querySelector:node,closest:selector=>({'[data-product-gallery]':gallery,'[data-gallery-image]':photos[index]})[selector]
 }));
 const gallery={
  dataset:{selectedSize:'100 ml'},closest:()=>root,querySelectorAll:()=>photos,
  querySelector:selector=>({'.detail-main-image':image,'[data-gallery-full]':full,'[data-gallery-caption]':caption,'[data-gallery-note]':note})[selector]
 };
 return {select,price,button,caption,note,full,click:index=>dispatch('click',photos[index]),choose:index=>{select.value=String(index);dispatch('change',select);}};
}

test('opening the 500 ml back photo selects the 500 ml SKU and price without reverting the angle',()=>{
 const page=setup();
 page.click(2);
 assert.equal(page.select.value,'2');
 assert.equal(page.price.textContent,'CHF 36.90');
 assert.equal(page.button.disabled,false);
 assert.equal(page.caption.textContent,'500 ml · Rückseite');
 assert.equal(page.full.href,'/photos/2');
 assert.equal(page.full.attrs['aria-label'],'500 ml · Rückseite gross öffnen');
 assert.equal(page.note.hidden,true);
 page.choose(1);
 assert.equal(page.select.value,'1');
 assert.equal(page.price.textContent,'CHF 19.90');
 assert.match(page.note.textContent,/250 ml.+100 ml/);
 page.click(0);
 assert.equal(page.select.value,'0');
 assert.equal(page.price.textContent,'CHF 9.90');
 assert.equal(page.note.hidden,true);
});

test('a photo of a sold-out size can be inspected without selecting its SKU',()=>{
 const page=setup({largeAvailable:false});
 page.click(2);
 assert.equal(page.select.value,'0');
 assert.equal(page.caption.textContent,'500 ml · Rückseite');
 assert.match(page.note.textContent,/100 ml.+500 ml/);
});
