import test from 'node:test';
import assert from 'node:assert/strict';
import {createStorefront} from '../src/storefront.js';
import {catalogProduct,cartFixture} from './fixtures.js';
const respond=data=>({ok:true,status:200,json:async()=>({data})});
test('catalog paginates products and variants without omitting later pages',async()=>{
 const seen=[];const fetchImpl=async(url,options)=>{const {query,variables}=JSON.parse(options.body);seen.push(variables);if(query.includes('query Variants'))return respond({product:{variants:{nodes:[{...catalogProduct.variants.nodes[0],id:'gid://shopify/ProductVariant/2'}],pageInfo:{hasNextPage:false,endCursor:null}}}});if(variables.after==='next-product')return respond({products:{nodes:[{...catalogProduct,id:'gid://shopify/Product/2',handle:'second',variants:{...catalogProduct.variants,pageInfo:{hasNextPage:false}}}],pageInfo:{hasNextPage:false,endCursor:null}}});return respond({products:{nodes:[catalogProduct],pageInfo:{hasNextPage:true,endCursor:'next-product'}}});};
 const store=createStorefront({fetchImpl});const products=await store.catalog();assert.equal(products.length,2);assert.equal(products[0].variants.length,2);assert.equal(seen.length,3);await store.catalog();assert.equal(seen.length,3,'catalog cache prevents duplicate requests');
});
test('catalog rejects an upstream error instead of returning fake stock',async()=>{
 const store=createStorefront({fetchImpl:async()=>({ok:true,json:async()=>({errors:[{message:'access denied'}]})})});await assert.rejects(()=>store.catalog(),/Verbindung/);
});
test('failed inventory mutations preserve user errors',async()=>{
 const store=createStorefront({fetchImpl:async()=>respond({cartLinesUpdate:{cart:null,userErrors:[{message:'Nicht genügend Lagerbestand.',code:'INVALID'}]}})});await assert.rejects(()=>store.mutateCart('update','cart',{lines:[]}),err=>err.status===422&&err.message.includes('Lagerbestand'));
});
test('cart warnings are returned with authoritative cart quantities',async()=>{
 const store=createStorefront({fetchImpl:async()=>respond({cartCreate:{cart:cartFixture(),userErrors:[],warnings:[{message:'Menge angepasst.'}]}})});const result=await store.mutateCart('create',null,{lines:[]});assert.equal(result.warnings[0].message,'Menge angepasst.');assert.equal(result.cart.totalQuantity,1);
});
test('cart note mutation stores the Shopify order note with the right variables',async()=>{
 let request;
 const store=createStorefront({fetchImpl:async(url,options)=>{request=JSON.parse(options.body);return respond({cartNoteUpdate:{cart:{...cartFixture(),note:'Grusskarte:\nAlles Liebe!'},userErrors:[],warnings:[]}});}});
 const note='Grusskarte:\nAlles Liebe!';
 const result=await store.mutateCart('note',cartFixture().id,{note});
 assert.match(request.query,/cartNoteUpdate\(cartId: \$cartId, note: \$note\)/);
 assert.equal(request.variables.cartId,cartFixture().id);
 assert.equal(request.variables.note,note);
 assert.equal(result.cart.note,note);
});
test('invalid store domains cannot turn the API proxy into an arbitrary URL proxy',()=>assert.throws(()=>createStorefront({domain:'attacker.example'}),/Domain/));
test('tomato sauce only offers the priced 500 ml SKU and reflects its availability',async()=>{
 const source={...catalogProduct,handle:'tomatensauce',variants:{nodes:[
  {...catalogProduct.variants.nodes[0],id:'gid://shopify/ProductVariant/450',title:'450 ml',availableForSale:true},
  {...catalogProduct.variants.nodes[0],id:'gid://shopify/ProductVariant/500',title:'500 ml',availableForSale:false,price:{amount:'7.00',currencyCode:'CHF'}}
 ],pageInfo:{hasNextPage:false}}};
 const [p]=await createStorefront({fetchImpl:async()=>respond({products:{nodes:[source],pageInfo:{hasNextPage:false}}})}).catalog();
 assert.equal(p.title,'Tomatensauce 500 ml');
 assert.deepEqual(p.variants.map(v=>v.id),['gid://shopify/ProductVariant/500']);
 assert.equal(p.variants[0].price.amount,'7.00');
 assert.equal(p.availableForSale,false);
});
test('stocked 250 ml sauce becomes directly purchasable but legacy 450 ml stays hidden',async()=>{
 const make=(id,title,availableForSale)=>({...catalogProduct.variants.nodes[0],id:'gid://shopify/ProductVariant/'+id,title,availableForSale,price:{amount:id===250?'3.50':'5.00',currencyCode:'CHF'}});
 const source={...catalogProduct,handle:'tomatensauce',variants:{nodes:[make(450,'450 ml',true),make(500,'500 ml',true),make(250,'250 ml',true)],pageInfo:{hasNextPage:false}}};
 const get=()=>createStorefront({fetchImpl:async()=>respond({products:{nodes:[source],pageInfo:{hasNextPage:false}}})}).catalog();
 let [p]=await get();
 assert.equal(p.title,'Tomatensauce');assert.deepEqual(p.variants.map(v=>v.title),['500 ml','250 ml']);assert.equal(p.variants[1].price.amount,'3.50');
 source.variants.nodes[2].availableForSale=false;
 [p]=await get();assert.deepEqual(p.variants.map(v=>v.title),['500 ml']);
});
test('public cart operations do not depend on a catalog token',async()=>{
 const seen=[];
 const store=createStorefront({token:'synthetic-catalog-token',fetchImpl:async(_url,options)=>{
  const {query}=JSON.parse(options.body);seen.push(options.headers);
  if(query.includes('mutation CreateCart'))return respond({cartCreate:{cart:cartFixture(),userErrors:[],warnings:[]}});
  if(query.includes('query Cart'))return respond({cart:cartFixture()});
  return respond({products:{nodes:[{...catalogProduct,variants:{...catalogProduct.variants,pageInfo:{hasNextPage:false}}}],pageInfo:{hasNextPage:false}}});
 }});
 const created=await store.mutateCart('create',null,{lines:[]});
 await store.cart(created.cart.id);await store.catalog();
 assert.equal(seen[0]['X-Shopify-Storefront-Access-Token'],undefined);
 assert.equal(seen[1]['X-Shopify-Storefront-Access-Token'],undefined);
 assert.equal(seen[2]['X-Shopify-Storefront-Access-Token'],'synthetic-catalog-token');
});

test('catalog stock is optionally enriched and inventory scope errors leave the catalog available',async()=>{
 const source={...catalogProduct,variants:{...catalogProduct.variants,pageInfo:{hasNextPage:false}}};
 for(const permitted of [true,false]){
  const requestNames=[];
  const store=createStorefront({token:'synthetic-inventory-token',fetchImpl:async(_url,options)=>{
   const {query,variables}=JSON.parse(options.body);
   if(query.includes('query Catalog')){
    requestNames.push('catalog');
    assert.doesNotMatch(query,/quantityAvailable/);
    return respond({products:{nodes:[source],pageInfo:{hasNextPage:false}}});
   }
   assert.match(query,/query ProductInventory/);
   requestNames.push('inventory');
   assert.equal(options.headers['X-Shopify-Storefront-Access-Token'],'synthetic-inventory-token');
   return permitted
     ? respond({nodes:[{id:variables.ids[0],quantityAvailable:3}]})
     : {ok:true,status:200,json:async()=>({data:{nodes:[null]},errors:[{message:'access denied'}]})};
  }});
  const [plain]=await store.catalog();
  assert.equal(plain.variants[0].quantityAvailable,undefined);
  const [stocked]=await store.catalog({includeInventory:true});
  assert.equal(stocked.variants[0].quantityAvailable,permitted?3:undefined);
  const [cached]=await store.catalog({includeInventory:true});
  assert.equal(cached.variants[0].quantityAvailable,permitted?3:undefined);
  assert.deepEqual(requestNames,['catalog','inventory']);
 }
});

test('stock verification trusts Shopify quantities and clears only its isolated temporary cart',async()=>{
 const variantId='gid://shopify/ProductVariant/1';
 const missingId='gid://shopify/ProductVariant/2';
 const requests=[];
 const probe=cartFixture();
 probe.lines.nodes=[{id:'gid://shopify/CartLine/probe',quantity:3,merchandise:{id:variantId}}];
 const store=createStorefront({token:'synthetic-catalog-token',fetchImpl:async(_url,options)=>{
  assert.equal(options.headers['X-Shopify-Storefront-Access-Token'],undefined);
  assert.equal(options.headers.Cookie,undefined);
  const {query,variables}=JSON.parse(options.body);
  requests.push(variables);
  if(query.includes('mutation CreateCart'))return respond({cartCreate:{cart:probe,userErrors:[],warnings:[]}});
  assert.match(query,/mutation RemoveLines/);
  return respond({cartLinesRemove:{cart:{...probe,lines:{nodes:[],pageInfo:{hasNextPage:false}}},userErrors:[],warnings:[]}});
 }});
 const lines=[{merchandiseId:variantId,quantity:4},{merchandiseId:missingId,quantity:2}];
 assert.deepEqual(await store.validateCartQuantities(lines),[{merchandiseId:variantId,quantity:3},{merchandiseId:missingId,quantity:0}]);
 assert.deepEqual(requests,[{lines},{cartId:probe.id,lineIds:['gid://shopify/CartLine/probe']}]);
});

test('stock verification reports an unavailable check when Shopify refuses the probe',async()=>{
 const store=createStorefront({fetchImpl:async()=>Response.json({errors:[{message:'Unavailable'}]},{status:503})});
 await assert.rejects(store.validateCartQuantities([{merchandiseId:'gid://shopify/ProductVariant/1',quantity:4}]),{status:503});
});
