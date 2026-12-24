import assert from 'node:assert/strict';
import {once} from 'node:events';
import test from 'node:test';
import {journalReader,cardsFor} from '../src/academy/fermentation.js';
import {createApp} from '../src/server.js';
import {articles,articlePage} from '../src/blog.js';

const batches=Array.from({length:7},(_,i)=>({id:String(i),name:i===6?'Zusatzansatz':'Most <'+i+'>'}));
const sample={readOnly:true,batches,entries:batches.flatMap(({id:batch})=>[
 {at:'2026-12-23T23:00',oe:46,temp:20,vol:null,batch,note:'intern',approx:true},
 {at:'2026-12-22',oe:35,temp:35,vol:1.5,batch,note:'intern'}
])};
test('Only the six public batches, sorted with approximate times, escaped names and changes',()=>{
 const cards=cardsFor(sample);
 assert.equal((cards.match(/data-batch=/g)||[]).length,6);
 assert.equal((cards.match(/<tbody>/g)||[]).length,6);
 assert.match(cards,/Most &lt;0&gt;/);
 assert.match(cards,/Anstieg \+11 °Oe/);
 assert.match(cards,/−15 °C/);
 assert.match(cards,/23.12.2026 · ca. 23:00/);
 assert.doesNotMatch(cards,/intern|Zusatzansatz|<script|<form|href=/);
 assert.throws(()=>cardsFor({...sample,readOnly:false}));
 assert.throws(()=>cardsFor({...sample,batches:[]}));
 assert.throws(()=>cardsFor({...sample,entries:[{...sample.entries[0],oe:'bad'},...sample.entries]}));
});
test('Public SSR and refresh use an anonymous read. No writes or request forwarding',async t=>{
 const readJournal=journalReader(async(url,options)=>{
  assert.equal(url,'https://biottos-gaerprotokoll.biottoslaedeli.chatgpt.site/api/journal');
  assert.deepEqual(options.headers,{Accept:'application/json'});
  assert.equal(options.credentials,'omit');
  return Response.json(sample);
 });
 const app=createApp({readJournal,store:{shop:async()=>null,catalog:async()=>[]}});
 app.listen(0,'127.0.0.1');await once(app,'listening');t.after(()=>app.close());
 const base='http://127.0.0.1:'+app.address().port;
 const html=await (await fetch(base+'/essigakademie',{headers:{cookie:'fake=visitor'}})).text();
 assert.match(html,/href="#gaerprotokoll"/);
 assert.match(html,/id="gaerprotokoll"/);
 assert.match(html,/data-live="true"/);
 assert.match(html,/gaerprotokoll.js/);
 const url=base+'/api/gaerprotokoll';
 const response=await fetch(url);
 assert.equal(response.headers.get('cache-control'),'no-store');
 const {cards,live}=await response.json();
 assert.ok(live&&html.includes(cards));
 for(const method of ['POST','PUT','DELETE'])assert.equal((await fetch(url,{method})).status,405);
});
test('Missing or non-public responses do not masquerade as live measurements',async()=>{
 for(const result of [new Response('Offline',{status:503}),Response.json({...sample,readOnly:false})]){
  assert.deepEqual(await journalReader(async()=>result)(),{cards:'',live:false});
 }
});
test('The editorial tomato archive keeps its search, reset and colour filter in the page template',()=>{
 const page=articlePage(articles.find(a=>a.handle==='ottos-tomatensorten'));
 assert.match(page,/id="otto20"[\s\S]*<form hidden><input type="search"[\s\S]*<select aria-label="Farbe">[\s\S]*<button type="reset">/);
 assert.equal(page.match(/ottos-archiv-20.js/g).length,1);
});
