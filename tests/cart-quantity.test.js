import assert from 'node:assert/strict';
import test from 'node:test';
import {clampQuantity,previewCart,quantityBounds} from '../public/assets/cart-quantity.js';

test('stock, quantity rules and a confirmed Shopify limit jointly constrain the requested quantity',()=>{
 const bounds=quantityBounds({quantityAvailable:19,quantityRule:{minimum:2,increment:2,maximum:22}},11);
 assert.deepEqual(bounds,{minimum:2,step:2,maximum:10});
 assert.equal(clampQuantity(20,bounds),10);
 assert.equal(clampQuantity(7,bounds),6);
 assert.equal(clampQuantity(4,quantityBounds({availableForSale:false})),null);
 assert.equal(clampQuantity(20,quantityBounds({currentlyNotInStock:true,availableForSale:true,quantityAvailable:0})),20);
});

test('optimistic totals preserve other lines and reconcile differences between line and cart subtotals',()=>{
 const cart={cost:{subtotalAmount:{amount:'16.50'}},lines:{nodes:[
  {id:'apple',quantity:1,cost:{totalAmount:{amount:'8.90'},subtotalAmount:{amount:'9.90'}}},
  {id:'pear',quantity:1,cost:{totalAmount:{amount:'6.60'}}}
 ]}};
 const result=previewCart(cart,line=>line.id==='apple'?20:line.quantity);
 assert.deepEqual(result.lines.get('apple'),{quantity:20,amount:178});
 assert.deepEqual(result.lines.get('pear'),{quantity:1,amount:6.6});
 assert.equal(result.totalQuantity,21);
 assert.equal(result.amount,204.60);
});
