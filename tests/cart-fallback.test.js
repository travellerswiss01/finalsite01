import assert from 'node:assert/strict';
import test from 'node:test';
import {cartVariantId,createFallbackCart,shopifyCartUrl} from '../public/assets/cart-fallback.js';

const apple=cartVariantId('1');
const pear=cartVariantId('2');
const soldOut=cartVariantId('3');
const products=[{title:'Essig',handle:'essig',variants:[
 {id:apple,title:'100 ml',availableForSale:true,price:{amount:'9.90'}},
 {id:pear,title:'250 ml',availableForSale:true,price:{amount:'19.90'}},
 {id:soldOut,title:'500 ml',availableForSale:false,price:{amount:'29.90'}}
]}];
const line=(merchandiseId,quantity)=>({merchandiseId,quantity});
const fallback=()=>createFallbackCart(async()=>products);

test('the fallback keeps variant quantities and builds an official Shopify checkout handoff',async()=>{
 const cart=fallback();
 const existing={lines:{nodes:[{merchandise:{id:apple},quantity:2}]}};
 const result=await cart.add([line(apple,1),line(pear,1)],existing);
 assert.equal(result.cart.totalQuantity,4);
 assert.equal(result.cart.cost.subtotalAmount.amount,'49.6');
 assert.equal(result.cart.checkoutUrl,'https://biottoslaedeli.myshopify.com/cart/1:3,2:1');
 const changed=await cart.change(apple,1);
 assert.equal(changed.cart.totalQuantity,2);
 await cart.change(apple,0);
 assert.equal((await cart.read()).cart.checkoutUrl,'https://biottoslaedeli.myshopify.com/cart/2:1');
 await cart.change(pear,0);
 assert.equal((await cart.read()).cart.checkoutUrl,null);
});

test('unavailable or invalid variants cannot change the existing selection',async()=>{
 const cart=fallback();
 await cart.add([line(apple,1)]);
 await assert.rejects(cart.add([line(pear,1),line(soldOut,1)]),/nicht verfügbar/);
 await assert.rejects(cart.add([line(apple,250)]),/höchstens 250/);
 assert.equal((await cart.read()).cart.totalQuantity,1);
 assert.equal(shopifyCartUrl([line('https://example.org',1)]),null);
 assert.equal(shopifyCartUrl([line(apple,1)],{cartPage:true}),'https://biottoslaedeli.myshopify.com/cart/1:1?storefront=true');
});

test('fallback checkout transfers the optional greeting via the Shopify cart note',async()=>{
 const cart=fallback();
 const result=await cart.add([line(apple,1)],null,'Viel Freude! & alles Liebe.');
 const checkout=new URL(result.cart.checkoutUrl);
 assert.equal(checkout.searchParams.get('note'),'Grusskarte:\nViel Freude! & alles Liebe.');
 assert.equal((await cart.change(apple,0)).cart.note,'');
});
