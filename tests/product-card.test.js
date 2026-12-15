import {test} from 'node:test';
import assert from 'node:assert/strict';
import {articlePurchase,card,giftConfigurator} from '../src/render.js';
import {normalizedProduct as sample} from './fixtures.js';
import {checkArticle,checkStyles,sources} from '../scripts/check-cards.js';
import {readFileSync} from 'node:fs';

const css=readFileSync(new URL('../public/assets/product-card.css',import.meta.url),'utf8');
const v=(id,title,amount,availableForSale=true)=>({...sample.variants[0],id:'gid://shopify/ProductVariant/'+id,title,price:{currencyCode:'CHF',amount},availableForSale});
const item={...sample,handle:'testflasche',variants:[v(1,'100ml','6.9',false),v(2,'250ml','13.9')]};
const pin={handle:item.handle,size:'100 ml'};

test('only one card template and no journal-specific purchase markup',sources);
test('the price, availability and URL correspond to the first purchasable SKU',()=>{
 const markup=card(item);
 assert.match(markup,/data-pc-link href="\/produkte\/testflasche\?variant=2"/);
 assert.match(markup,/data-price aria-live="polite">CHF 13\.90/);
 assert.match(markup,/value="1"[^>]+disabled/);
 assert.match(markup,/value="2"[^>]+selected/);
 assert.match(markup,/aria-label="Gebinde für Testprodukt"/);
});
test('a sold-out pinned size never turns into a different line',()=>{
 const html=articlePurchase([pin],[item]);
 assert.match(html,/journal-buy-testflasche/);
 assert.match(html,/testflasche\?variant=1/);
 assert.match(html,/type="submit"[^>]+disabled/);
 assert.doesNotMatch(html,/250 ml|variant=2/);
});
test('a missing editorial SKU provides a product link without a buy button',()=>{
 const html=articlePurchase([{...pin,size:'999 ml'}],[item]);
 assert.match(html,/href="\/produkte\/testflasche"/);
 assert.doesNotMatch(html,/<form|cart\/add/);
});
test('the gift builder never generates nested forms or sells an unpriced size',()=>{
 const html=giftConfigurator([{...item,variants:[v(3,'500ml','0'),...item.variants]}]);
 assert.equal(html.match(/<form\b/g).length,1);
 assert.match(html,/ProductVariant\/3"[^>]+disabled/);
 assert.match(html,/ProductVariant\/2"[^>]+selected/);
});
test('the design guard rejects red calls to action, framing, shadows and lost focus',()=>{
 for(const bad of ['.pc-buy{background:#e60019}', '.pc-buy{background:rgb(219, 10, 15)}',
  '.pc-buy{background:#f04a46}', '.product-card{border:2px solid green}', '.product-card{box-shadow:0 1px black}'])
  assert.throws(()=>checkStyles(css+bad));
 assert.throws(()=>checkStyles(css.replaceAll('focus-visible','removed')));
});
test('new articles reject custom links, inline styles, duplicate handles and unknown sizes',()=>{
 const a={handle:'rezept',body:'<p>Rezept</p>',purchase:[pin]};
 assert.doesNotThrow(()=>checkArticle(a,[item]));
 for(const body of ['<a href="/cart/123:1">Kaufen</a>','<a style="color:red">Kaufen</a>','<form></form>','<div class="product-card"></div>','<a href="/produkte/nihil">Link</a>'])
  assert.throws(()=>checkArticle({...a,body},[item]));
 for(const purchase of [[pin,pin],[{...pin,size:'999ml'}],[{...pin,price:'7.90'}],[{handle:'unbekannt'}]])
  assert.throws(()=>checkArticle({...a,purchase},[item]));
});
