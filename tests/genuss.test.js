import assert from 'node:assert/strict';
import {fragen,genuss} from '../src/genuss.js';
import {articles,articlePage,articleUrl} from '../src/blog.js';
import data from '../src/academy/lexicon.json' with {type:'json'};
import {academyOverrides} from '../src/academy/content.js';
const entry=data.lexicon.find(x=>x.slug==='apfelbalsamico');
const body='BIOTTOS-ACADEMY-V1:'+Buffer.from(JSON.stringify([entry])).toString('base64url');
assert.deepEqual(academyOverrides({lexicon:{body}}).lexicon,[entry]);
const urls=new Set(['/kontakt',...articles.map(articleUrl),...data.lexicon.map(x=>'/essigakademie/lexikon/'+x.slug),...Object.keys(fragen).map(k=>'/produkte/'+k)]);
assert.equal(genuss('constructor'),'');
assert.equal(fragen.apfelbalsamico.length,8);
const recipes=articles.filter(a=>['vanilleglace-apfel-brezeli','nuesslisalat-apfelbalsamico'].includes(a.handle));
assert.equal(recipes.length,2);
for(const a of recipes)assert.match(articlePage(a),/Von Balsamico-Sepp/);
for(const html of [...Object.keys(fragen).map(genuss),...recipes.map(a=>a.body)])for(const [,url] of html.matchAll(/href="([^"]+)"/g))assert.ok(urls.has(url),url);
for(const [words,label] of [[0,'1 Minute'],[1,'1 Minute'],[180,'1 Minute'],[181,'2 Minuten'],[361,'3 Minuten']]){
 const html=articlePage({...recipes[0],body:'<p>'+'Apfel '.repeat(words)+'</p>'});
 assert.ok(html.includes(label+' Lesezeit'),String(words));
}
