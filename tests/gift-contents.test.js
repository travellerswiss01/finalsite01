import test from 'node:test';
import assert from 'node:assert/strict';
import {listing,productPage} from '../src/render.js';

test('Harass contents keep confirmed quantities even without matching singles',()=>{
 const html=listing([],{gifts:true});
 const contents=handle=>html.split('id="'+handle+'"')[1].split('</details>')[0];
 const apple=contents('thurgauer-apfelharass');
 assert.equal(apple.match(/<li>/g).length,4);
 assert.equal(apple.match(/100 ml/g).length,2);
 assert.match(apple,/Biottos Apfelsaft.*pfelessig.*pfelbalsamico.*Zwetschgen/);
 const festive=contents('thurgauer-festtags-harass');
 assert.equal(festive.match(/<li>/g).length,5);
 assert.doesNotMatch(festive,/bt-set-size/);
});

test('Direct duo link shows the selected Shopify size for both bottles',()=>{
 const variants=[100,250].map(size=>({id:'gid://shopify/ProductVariant/'+size,title:'2 x '+size+' ml',availableForSale:true,price:{amount:'18.90',currencyCode:'CHF'}}));
 const product={id:'gid://shopify/Product/1',handle:'balsamico-duo',title:'Balsamico-Duo',description:'',productType:'Geschenksets',images:[],availableForSale:true,variants};
 const html=productPage(product,variants[1]);
 assert.match(html,/data-set-variant="100" hidden/);
 assert.match(html,/data-set-variant="250">.*Apfelbalsamico.*250 ml.*Birnen-Balsamico.*250 ml/);
});
