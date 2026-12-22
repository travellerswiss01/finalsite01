import tomatoEntries from '../src/tomaten.json' with {type:'json'};
import test from 'node:test';
import assert from 'node:assert/strict';
import {discoveryPages} from '../src/discovery-pages.js';
import {home,productPage,shell} from '../src/render.js';
import {normalizedProduct} from './fixtures.js';
test('Sortenbuch is reachable in both menus, on the home page and from the apple balsamico',()=>{
 const page=discoveryPages['/sortenbuch'];
 const html=shell(page.content,{...page,path:'/sortenbuch'});
 assert.equal((html.match(/<h1[ >]/g)||[]).length,1);
 assert.equal((html.match(/href="\/sortenbuch"/g)||[]).length,2);
 assert.match(html,/Gelbjoggler/);
 assert.match(html,/Regenapfel/);
 assert.doesNotMatch(html,/APF-\d|\bHofnotiz|Baum-Nr|Later Up My Gold|Kitzorans/);
 const apple={...normalizedProduct,handle:'apfelbalsamico',title:'Apfelbalsamico'};
 assert.match(home([apple]),/href="\/sortenbuch"/);
 assert.match(productPage(apple),/Entdecke unsere Apfelsorten/);
 assert.doesNotMatch(productPage({...apple,handle:'apfelessig'}),/Entdecke unsere Apfelsorten/);
});
test('Tomatenkapitel enthält alle Hofnamen mit getrennten Bildnachweisen',()=>{
 const content=discoveryPages['/sortenbuch'].content.split('id="tomaten"')[1].split('class="sb-sources"')[0];
 assert.equal(content.match(/<article /g).length,20);
 assert.match(content,/Süsse von Ungarn/);
 assert.match(content,/Basler Röteli/);
 const sources=discoveryPages['/sortenbuch'].content.split('class="sb-sources"')[1];
 const escapeAttr=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
 const entries=tomatoEntries.filter(entry=>entry.photo);
 assert.ok(entries.length>0);
 assert.equal(content.match(/<img /g).length,entries.length);
 for(const {name,photo} of entries){
  assert.ok(content.includes('src="'+escapeAttr(photo.img)+'"'),name);
  const credit=sources.split('<li><strong>'+escapeAttr(name)+'</strong>')[1]?.split('</li>')[0];
  assert.ok(credit?.includes('href="'+escapeAttr(photo.url)+'"'),name);
  assert.match(photo.terms,/^https?:\/\/creativecommons\.org\//);
  assert.ok(credit.includes('href="'+escapeAttr(photo.terms)+'"'),name);
 }
 assert.doesNotMatch(content,/<form|<button/);
});
