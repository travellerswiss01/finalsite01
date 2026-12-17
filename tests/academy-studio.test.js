import test from 'node:test';
import assert from 'node:assert/strict';
import {academyRoutes,academySeeds,academyPage,matchAcademy} from '../src/academy/view.js';
import {productPage,shell} from '../src/render.js';
import {normalizedProduct} from './fixtures.js';

function render(path,query=''){
 return academyPage(matchAcademy(path,academySeeds),new URLSearchParams(query),academySeeds,[]).content;
}
test('Every academy route keeps one heading, valid drawings and navigable topics without JavaScript',()=>{
 const routes=academyRoutes(academySeeds);
 for(const path of routes){
  const html=render(path);
  assert.equal((html.match(/<h1[ >]/g)||[]).length,1,path);
  assert.doesNotMatch(html,/d="undefined"/);
  assert.match(html,/class="bt-menu"/);
  for(const [,href] of html.matchAll(/href="(\/essigakademie[^"?#]*)"/g))assert.ok(routes.includes(href),href);
 }
});
test('The home page exposes the tasting and all four pairings with native disclosures',()=>{
 const html=render('/essigakademie');
 assert.match(html,/id="probieren"/);
 assert.match(html,/class="bt-quiz"/);
 assert.equal((html.match(/name="pairing"/g)||[]).length,4);
 assert.equal((html.match(/name="taste"/g)||[]).length,3);
 assert.match(shell(html,{path:'/essigakademie'}),/academy-studio\.js/);
 assert.doesNotMatch(shell('',{path:'/warenkorb'}),/academy-studio\.js|class="bt-explore"/);
});
test('Finder keeps advanced criteria visible on return and accepts short selections',()=>{
 const path='/essigakademie/essigfinder';
 const brief=render(path,'gericht-finden=1&dish=cheese');
 assert.equal((brief.split('class="bt-more"')[0].match(/<select /g)||[]).length,3);
 assert.match(brief,/id="ac-finder-result"/);
 assert.match(render(path,'sweetness=2'),/class="bt-more" open/);
});
test('Only apple balsamic receives the apple profile, after the original order form',()=>{
 const html=productPage({...normalizedProduct,handle:'apfelbalsamico'});
 assert.ok(html.indexOf('id="bestellen"')>=0 && html.indexOf('class="bt-profile"')>html.indexOf('id="bestellen"'));
 assert.match(html,/Reife des Apfelessigs/);
 assert.doesNotMatch(productPage(normalizedProduct),/bt-profile/);
});
