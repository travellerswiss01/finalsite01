import {test} from 'node:test';
import assert from 'node:assert/strict';
import {home,listing,shell} from '../src/render.js';
import {normalizedProduct} from './fixtures.js';

const size=(id,title,amount,availableForSale=true)=>({
 ...normalizedProduct.variants[0],id:'gid://shopify/ProductVariant/'+id,
 title,price:{amount,currencyCode:'CHF'},availableForSale
});
const products=['apfelbalsamico','apfelessig','birnen-balsamico'].map((handle,i)=>({
 ...normalizedProduct,handle,featuredImage:{...normalizedProduct.featuredImage,altText:'Flasche 100 ml'},productType:'Essig & Balsamico',
 variants:[size(60+i,'250 ml','22.60'),size(70+i,'100ml','11.50')]
}));
const lead=rows=>home(rows).split('class="bt-degu-request-row"')[0];

test('the pictured bottle, current price and order link refer to the same 100 ml variant',()=>{
 const hero=lead(products);
 assert.match(hero,/100 ml [^<]*<span [^>]+>·<\/span> <strong>CHF 11\.50/);
 assert.match(hero,/class="home-order" href="\/produkte\/apfelbalsamico\?variant=70">Balsamico bestellen/);
 assert.match(hero,/class="home-bottle" href="\/produkte\/apfelbalsamico\?variant=70"/);
 assert.doesNotMatch(hero,/CHF 22\.60|bt-degu-links/);
 const unavailable=structuredClone(products);
 unavailable[0].variants[1].availableForSale=false;
 assert.doesNotMatch(lead(unavailable),/Balsamico bestellen/);
 unavailable[0].variants.pop();
 assert.doesNotMatch(lead(unavailable),/home-price|variant=70/);
});

test('only the home page has the compact banner and the collection shortcut before the story',()=>{
 const html=shell(home(products),{path:'/'});
 assert.match(html,/home-delivery/);
 assert.doesNotMatch(html,/data-notice-toggle/);
 assert.match(html,/class="home-range".*Essig &amp; Balsamico.*href="\/sortiment\?kategorie=Essig%20%26%20Balsamico">Alle ansehen/);
 assert.ok(html.indexOf('class="home-range"')<html.indexOf('class="bt-degu-links"'));
 assert.match(shell('',{path:'/sortiment'}),/data-notice-toggle/);
});

test('home plus reveals the existing product form and leaves full catalogue controls intact',()=>{
 const first=home(products).split('class="home-range"')[1].split('</article>')[0];
 assert.match(first,/class="pc-from">ab <\/span>CHF 11\.50/);
 assert.match(first,/<details class="pc-options"><summary aria-label="[^"]+">[\s\S]*?data-variant-select[\s\S]*?value="70"[^>]*selected[\s\S]*?type="submit"/);
 assert.doesNotMatch(listing(products),/pc-options|pc-from/);
});
