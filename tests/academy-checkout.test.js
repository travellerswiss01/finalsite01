import test from 'node:test';
import assert from 'node:assert/strict';
import {createApp} from '../src/server.js';
import {normalizedProduct,cartFixture} from './fixtures.js';
import {academyPage,academySeeds,matchAcademy} from '../src/academy/view.js';
import {giftConfigurator,listing} from '../src/render.js';

const checkoutUrl='https://biottoslaedeli.myshopify.com/cart/c/test';
const price={amount:'29.00',currencyCode:'CHF'};
const variant={
 id:'gid://shopify/ProductVariant/42',title:'Default Title',price,
 availableForSale:true,requiresShipping:false,selectedOptions:[],image:null
};
const course={
 id:'gid://shopify/Product/42',title:'Essig & Balsamico mit Sepp',handle:'essig-balsamico-mit-sepp',
 tags:['essigakademie-download'],availableForSale:true,requiresSellingPlan:false,
 variants:[variant],images:[],featuredImage:null,description:'Selbstlernkurs',productType:'Onlinekurs'
};

async function book({product=course,fields={},origin,checkout=checkoutUrl,item=variant}={}){
 const mutations=[];
 let cartReads=0;
 const store={
  domain:'biottoslaedeli.myshopify.com',
  catalog:async()=>[normalizedProduct,product],
  cart:async()=>{cartReads++;return cartFixture();},
  mutateCart:async(action,id,input)=>{
   mutations.push({action,id,input});
   const cart=cartFixture();
   cart.id='gid://shopify/Cart/isolated';
   cart.checkoutUrl=checkout;
   cart.cost={subtotalAmount:price,totalAmount:price};
   cart.lines.nodes[0].cost=cart.cost;
   cart.lines.nodes[0].merchandise={...item,product:{title:course.title,handle:course.handle}};
   return {cart,warnings:[]};
  }
 };
 const app=createApp({store,readJournal:async()=>({})});
 await new Promise(resolve=>app.listen(0,'127.0.0.1',resolve));
 const base='http://127.0.0.1:'+app.address().port;
 try{
  const response=await fetch(base+'/essigakademie/buchen',{
   method:'POST',redirect:'manual',
   headers:{Origin:origin??base,Cookie:'biottos_cart='+encodeURIComponent(cartFixture().id)},
   body:new URLSearchParams({variant:variant.id,price:price.amount,...fields})
  });
  assert.equal(cartReads,0);
  assert.equal(response.headers.get('set-cookie'),null);
  return {mutations,status:response.status,location:response.headers.get('location')};
 }finally{
  app.closeAllConnections();
  await new Promise(resolve=>app.close(resolve));
 }
}

function assertStopped({status,location}){
 if(status===303)assert.match(location,/^\/essigakademie(?:[?#]|$)/);
 else assert.ok(status>=400 && status<500,'Unexpected status '+status);
}

test('Booking creates an isolated single-course checkout without touching the existing cart',async()=>{
 const {status,location,mutations}=await book();
 assert.equal(status,303);
 assert.equal(location,checkoutUrl);
 assert.deepEqual(mutations,[{action:'create',id:null,input:{lines:[{merchandiseId:variant.id,quantity:1}]}}]);
});

test('Wrong origin, different variant, stale price and ineligible products stop before cart creation',async()=>{
 for(const options of [
  {origin:'https://other.example'},
  {fields:{variant:normalizedProduct.variants[0].id}},
  {product:{...course,variants:[{...variant,price:{...price,amount:'39.00'}}]}},
  {product:{...course,variants:[{...variant,requiresShipping:true}]}},
  {product:{...course,requiresSellingPlan:true}},
  {product:{...course,tags:[]}},
  {product:{...course,variants:[{...variant,availableForSale:false}]}}
 ]){
  const result=await book(options);
  assertStopped(result);
  assert.deepEqual(result.mutations,[],JSON.stringify(options));
 }
});

test('A mismatched checkout host or cart line cannot redirect a buyer to payment',async()=>{
 for(const options of [
  {checkout:'https://biottoslaedeli.myshopify.com.example.org/checkouts/cn/test'},
  {item:normalizedProduct.variants[0]}
 ]){
  const result=await book(options);
  assert.equal(result.mutations.length,1);
  assertStopped(result);
 }
});

function offer(products,query=''){
 return academyPage(matchAcademy('/essigakademie'),new URLSearchParams(query),academySeeds,products)
  .content.match(/<section class="ac-course"[\s\S]*?<\/section>/)[0];
}

test('Offer uses the exact Shopify variant and price, without leaking a private file',()=>{
 const html=offer([normalizedProduct,course]);
 assert.match(html,/method="post" action="\/essigakademie\/buchen"/);
 assert.ok(html.includes('name="variant" value="'+variant.id+'"'));
 assert.match(html,/name="price" value="29\.00"/);
 assert.match(html,/CHF 29\.00/);
 assert.equal((html.match(/<button/g)||[]).length,1);
 assert.ok(html.indexOf('<button')<html.indexOf('<ol'));
 assert.match(html,/E-Mail/);
 assert.match(html,/Kein Abo/);
 assert.match(html,/Keine Versandkosten/);
 for(const name of ['Visa','Mastercard','American Express','UnionPay','Apple Pay','Google Pay','Shop Pay'])
  assert.ok(html.includes(name));
 assert.doesNotMatch(html,/In Vorbereitung|Kursstart per|mailto:|\.pdf|data:application|chatgpt\.site|TWINT|PayPal/i);
 const repriced={...course,variants:[{...variant,price:{amount:'47.9',currencyCode:'CHF'}}]};
 assert.match(offer([repriced]),/CHF 47\.90/);
 assert.match(offer([course],'buchung=pruefen'),/role="alert"/);
 assert.doesNotMatch(offer([course],'buchung=%3Cscript%3E'),/<script/);
 assert.doesNotMatch(giftConfigurator([course]),/data-gift-item/);
 assert.match(listing([course]),/href="\/essigakademie#onlinekurs"/);
});
test('No checkout for ambiguous, missing or non-digital offers',()=>{
 const invalid=[
  {...course,variants:[]}, {...course,variants:[variant,variant]},
  {...course,availableForSale:false},{...course,title:'Anderer Kurs'},
  {...course,requiresSellingPlan:undefined},{...course,tags:[]},
  ...[{requiresShipping:true},{requiresShipping:undefined},{id:'invalid'},{price:{amount:'0',currencyCode:'CHF'}},
   {price:{amount:'29',currencyCode:'EUR'}},{price:{amount:'abc',currencyCode:'CHF'}}]
   .map(change=>({...course,variants:[{...variant,...change}]}))
 ];
 for(const products of [[],[course,course],...invalid.map(p=>[p])]){
  const content=offer(products);
  assert.doesNotMatch(content,/<form|Kurs buchen|CHF|Kasse|Zahlungsmöglichkeiten/);
  assert.match(content,/nicht buchbar/);
 }
});

test('Product pages lead to the academy, and ordinary cart requests cannot add the course',async()=>{
 const store={catalog:async()=>[normalizedProduct,course],shop:async()=>null};
 const app=createApp({store,readJournal:async()=>({})});
 await new Promise(resolve=>app.listen(0,'127.0.0.1',resolve));
 const base='http://127.0.0.1:'+app.address().port;
 try{
  const page=await fetch(base+'/produkte/'+course.handle,{redirect:'manual'});
  assert.equal(page.status,302);
  assert.equal(page.headers.get('location'),'/essigakademie#onlinekurs');
  const academy=await fetch(base+'/essigakademie');
  assert.equal(academy.status,200);
  assert.match(await academy.text(),/method="post" action="\/essigakademie\/buchen"/);
  const get=await fetch(base+'/essigakademie/buchen',{redirect:'manual'});
  assert.equal(get.status,405);
  const add=await fetch(base+'/api/cart/add',{
   method:'POST',headers:{Origin:base,'Content-Type':'application/json'},
   body:JSON.stringify({variantId:variant.id,quantity:1})
  });
  assert.equal(add.status,422);
  assert.match((await add.json()).error,/Essigakademie/);
  assert.equal(add.headers.get('set-cookie'),null);
 }finally{
  app.closeAllConnections();
  await new Promise(resolve=>app.close(resolve));
 }
});
