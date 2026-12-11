import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {cookingService, home, shell} from '../src/render.js';

test('Lucia has a dedicated service page with the agreed offer and a prepared inquiry',()=>{
 const page=cookingService();
 assert.match(page,/Kochen mit Lucia<br>bei dir zu Hause/);
 assert.match(page,/Geburtstage, Familienfeiern/);
 assert.match(page,/bis zu 20 Personen im Kanton Thurgau/);
 assert.match(page,/deckt den Tisch, kocht in deiner Küche und serviert/);
 assert.match(page,/Abwasch und räumt die Küche auf/);
 assert.match(page,/name="guests" type="number" min="1" max="20"/);
 assert.match(page,/data-subject="Kochservice-Anfrage für Lucia"/);
 assert.match(page,/src="\/assets\/lucia-kocht\.jpg"/);
 assert.match(page,/class="cooking-inspiration"/);
 assert.match(readFileSync(new URL('../public/assets/sections.css',import.meta.url),'utf8'),/url\('\/assets\/lucia-hero-banner\.webp'\)/);
 assert.equal((page.match(/class="cooking-menu-image"/g)||[]).length,4);
 for(let i=1;i<=7;i++)assert.match(page,new RegExp(`/assets/lucia-menu-${i}\\.webp`));
});

test('homepage puts the balsamico and tasting first, without a rotating hero',()=>{
 const page=home([{handle:'apfelbalsamico',featuredImage:{url:'https://cdn.shopify.com/test.png'}}]);
 assert.match(page,/<h1 id="DegustationTitle"><a class="bt-degu-title-link" href="\/produkte\/apfelbalsamico">Apfelbalsamico<\/a><\/h1>/);
 assert.match(page,/Aus 33 Thurgauer Apfelsorten\./);
 assert.match(page,/aria-labelledby="BtPressHeading"/);
 assert.match(page,/tagblatt\.ch[^"]+ld\.4283393/);
 assert.match(page,/href="\/produkte\/apfelbalsamico">Balsamico bestellen/);
 assert.match(page,/href="#BtDegustationRequest">Degustation anfragen/);
 assert.match(page,/href="\/kochservice">Lucias Kochservice entdecken/);
 assert.match(page,/src="\/assets\/lucia-kocht\.jpg"/);
 for(const path of ['/geschenkkoerbe','/geschenk-konfigurator','/saisonales','/firmengeschenke'])assert.ok(page.includes(`href="${path}"`));
 assert.doesNotMatch(page,/data-offer-carousel/);
 assert.ok(page.indexOf('id="DegustationTitle"')<page.indexOf('id="BtLuciaTeaser"'));
 assert.match(cookingService(),/class="bt-cooking-food"/);
});

test('Kochservice is linked and marked current in the site navigation',()=>{
 const html=shell(cookingService(),{path:'/kochservice',title:'Kochen mit Lucia im Thurgau'});
 assert.match(html,/<a href="\/kochservice" aria-current="page">Kochservice<\/a>/);
 assert.match(html,/<title>Kochen mit Lucia im Thurgau \| Biottos Lädeli<\/title>/);
});
