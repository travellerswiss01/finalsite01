import test from 'node:test';
import assert from 'node:assert/strict';
import {productGallery,card,buyForm} from '../src/render.js';
const photo=(name,altText='')=>({url:`https://cdn.shopify.com/files/${name}`,altText,width:100,height:100});
const size=(title,image,id)=>({title,image,id,availableForSale:true,price:{amount:'6.90',currencyCode:'CHF'}});
const make=(handle,title,images,variants)=>({handle,title,images,featuredImage:images[0],variants,id:handle,availableForSale:true});
test('Apple vinegar: 100 ml first, 500 ml front then back and no misleading 250 ml photo',()=>{
 const small=photo('rn-image_picker_lib_temp_ff2a8155-abdd-460b-845d-4b608fc97d57.png');
 const front=photo('apfelessig-500ml-vorderseite-weiss.png');
 const back=photo('apfelessig-500ml-rueckseite-weiss.png');
 const p=make('apfelessig','Apfelessig',[back,small,front],[size('100ml',small,'one'),size('250ml',small,'two'),size('500ml',front,'three')]);
 const html=productGallery(p);
 assert.match(html,/data-gallery-caption>100 ml · Vorderseite/);
 assert.deepEqual([...html.matchAll(/data-gallery-label="([^"]+)"/g)].map(m=>m[1]),['100 ml · Vorderseite','500 ml · Vorderseite','500 ml · Rückseite']);
 assert.match(buyForm(p),/data-gallery-size="250 ml"[^>]+data-image-note="Abgebildet: 100 ml\."/);
});
test('Tomato sauce: never presents a 500 ml label as 450 ml',()=>{
 const old=photo('1000007620.png');
 const front=photo('tomatensauce-500ml-vorne-weiss.png');
 const back=photo('tomatensauce-500ml-rueckseite-weiss.png');
 const p=make('tomatensauce','Tomatensauce',[old,front,back],[size('450 ml',old,'one'),size('500 ml',front,'two')]);
 assert.match(productGallery(p),/Kein Foto für 450 ml\. Abgebildet: 500 ml\./);
 assert.doesNotMatch(productGallery(p),/1000007620/);
 assert.match(card(p),/Abgebildet: 500 ml\./);
 assert.match(buyForm(p),/value="one"[^>]*selected/);
});
test('Single photos no longer have numbered filler or visible empty thumbnails',()=>{
 const p=make('birnen-duo','Birnen-Duo',[photo('birnen-duo-2x100ml.jpg')],[size('Default Title',null,'one')]);
 const html=productGallery(p);
 assert.doesNotMatch(html,/Produktfoto 1/);
 assert.match(html,/data-gallery-caption>2 × 100 ml · Geschenkset/);
 assert.match(html,/product-gallery-thumbs" hidden/);
});
