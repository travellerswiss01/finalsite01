import {readFileSync,readdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {articles,articlePage,localArticleBody} from '../src/blog.js';
import {home,listing,articlePurchase,giftConfigurator} from '../src/render.js';
import {academyRoutes,academySeeds,academyPage,matchAcademy} from '../src/academy/view.js';
import {createStorefront} from '../src/storefront.js';
import {variantTitle} from '../src/gallery.js';

const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const files=dir=>readdirSync(new URL('../'+dir,import.meta.url),{recursive:true}).map(x=>x.replaceAll('\\','/'));
const norm=v=>String(v).toLowerCase().replace(/\s/g,'');
const fail=(what,msg)=>{throw new Error(what+' · '+msg);};
export function checkArticle(a,products){
 const body=a.body||'';
 if(/<\s*(?:form|button|style|script|iframe|input|select|object|embed)\b|\s(?:style|on\w+|data-cart-add)\s*=|\/cart(?:[\/?"'#]|$)|class\s*=\s*["'][^"']*(?:button|product-card|pc-|journal-buy)/i.test(body))
  fail(a.handle,'Kauf-HTML oder Inline-Stil im Artikel. purchase verwenden.');
 const handles=new Set();
 for(const item of a.purchase||[]){
  if(!/^[a-z0-9][a-z0-9-]*$/.test(item.handle)||handles.has(item.handle))fail(a.handle,'Produktkennung fehlt oder ist doppelt');
  if(Object.keys(item).some(k=>!['handle','title','size','image'].includes(k)))fail(a.handle,'Unerlaubtes Kartenfeld');
  handles.add(item.handle);
  if(!products)continue;
  const p=products.find(p=>p.handle===item.handle);
  if(!p)fail(a.handle,'Produkt fehlt: '+item.handle);
  if(item.size&&p.variants.filter(v=>norm(variantTitle(p,v))===norm(item.size)).length!==1)fail(a.handle,'Gebinde fehlt oder ist mehrdeutig: '+item.size);
 }
 if(products){
  for(const [,handle] of localArticleBody(body).matchAll(/href=["']\/produkte\/([a-z0-9-]+)/gi)){
   if(!products.some(p=>p.handle===handle)&&!(a.handle==='weihnachtsmarkt-aadorf-2026'&&handle==='chli-fii'))fail(a.handle,'Unbekannter Produktlink '+handle);
  }
 }
}
export function checkStyles(css){
 const clean=css.replace(/\/\*[\s\S]*?\*\//g,'');
 if(!/--pc-ink:\s*#090d0c\b/i.test(clean)||!clean.includes('focus-visible'))fail('Design B','Grundfarbe oder Fokus fehlt');
 if(/var\(--red|#(?:e60019|b90015|f00(?:000)?|ff0000|dc2626)\b|:\s*red\b|rgb\(\s*(?:2[0-5]\d|1[89]\d)[,\s]+[0-6]?\d[,\s]+[0-6]?\d/i.test(clean))
  fail('Design B','Rote Verkaufsfarbe');
 for(const [,selectors,values] of clean.matchAll(/([^{}]+)\{([^{}]*)\}/g)){
  if(!selectors.split(',').some(x=>/(?:\.product-card(?:\[data-card\])?|\.pc-buy)$/.test(x.trim())))continue;
  if(/(?:^|;)\s*(?:box-shadow|border(?:-(?:top|bottom|left|right|inline|block))?)\s*:\s*(?!(?:none|0)\s*(?:;|$))[^\s]/i.test(values))fail('Design B','Rahmen oder Schatten');
  if(selectors.includes('.pc-buy')&&/background(?:-color)?\s*:/.test(values)&&!/background\s*:\s*var\(--pc-ink\)/.test(values))fail('Design B','Kauffarbe ausserhalb der Tokens');
 }
}
export function sources(){
 for(const article of articles)checkArticle(article);
 checkStyles(read('public/assets/product-card.css'));
 for(const file of files('public/assets').filter(f=>f.endsWith('.css')&&f!=='product-card.css')){
  const css=read('public/assets/'+file);
  if(/\.(?:product-card|pc-(?:buy|title|price|media|photo|picker|info|size|grid)|journal-buy-item|discovery-product|ac-variants)\b/.test(css))
   fail(file,'Kartendesign ausserhalb von product-card.css');
 }
 for(const file of files('src').filter(f=>f.endsWith('.js')&&!['product-card.js','catalog-ui.js'].includes(f))){
  if(/class=["'](?:product-card|product-form|pc-buy)\b|data-cart-add=|myshopify\.com\/cart\/add/.test(read('src/'+file)))fail(file,'Unabhängige Kaufvorlage');
 }
}
export async function live(){
 const products=await createStorefront().catalog();
 assert.ok(products.length>0,'Shopify hat keinen Katalog geliefert');
 const map=new Map(products.map(p=>[p.handle,p]));
 let cards=0;
 function verify(html,context){
  for(const match of html.matchAll(/<article class="product-card" data-card="([^"]+)"[\s\S]*?<\/article>/g)){
   const [code,handle]=match,p=map.get(handle);
   const sku=code.match(/data-pc-link href="\/produkte\/[^"]+\?variant=(\d+)"/)?.[1]||code.match(/href="\/produkte\/[^"]+\?variant=(\d+)"[^>]*data-pc-link/)?.[1];
   if(!p?.variants.some(v=>v.id.endsWith('/'+sku)))fail(context,'Falscher Variantenlink: '+handle);
   if(!code.includes('data-photo')||!code.includes('class="pc-title"')||!code.includes('class="pc-price"'))fail(context,'Karte unvollständig: '+handle);
   if(/style=|CHF 0\.00|Default Title/.test(code))fail(context,'Preis, Gebinde oder Stil ungültig: '+handle);
   cards++;
  }
 }
 for(const a of articles){
  checkArticle(a,products);
  const html=articlePage(a,articlePurchase(a.purchase,products),products);
  const before=cards;
  verify(html,a.handle);
  assert.equal(cards-before,a.purchase?.length||0,a.handle);
 }
 for(const html of [home(products),listing(products),listing(products,{gifts:true}),listing(products,{seasonal:true}),giftConfigurator(products)])verify(html,'Storefront');
 const routes=academyRoutes();
 for(const path of routes){
  const page=academyPage(matchAcademy(path,academySeeds),new URLSearchParams(),academySeeds,products);
  verify(page.content,path);
 }
 console.log(`${products.length} Produkte · ${articles.length} Beiträge · ${routes.length} Akademiepfade · ${cards} Karten`);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 sources();
 if(process.argv.includes('--live'))await live();
 console.log('Produktkarten B geprüft');
}
