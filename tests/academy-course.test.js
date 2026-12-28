import test from 'node:test';
import assert from 'node:assert/strict';
import {academyPage,academySeeds,matchAcademy} from '../src/academy/view.js';
import {shell,EMAIL} from '../src/render.js';

function html(path){
 const {content,...meta}=academyPage(matchAcademy(path),new URLSearchParams(),academySeeds,[]);
 return shell(content,meta);
}

test('Course onboarding gives free, usable advice without scripts or a Shopify catalogue',()=>{
 const page=html('/essigakademie');
 assert.equal((page.match(/class="ac-sample"/g)||[]).length,3);
 assert.equal((page.match(/data-answer="true"/g)||[]).length,3);
 assert.equal((page.match(/data-answer="false"/g)||[]).length,3);
 assert.equal((page.match(/<div data-sample-solution>/g)||[]).length,3);
 assert.ok(page.includes('id="themen"')&&page.includes('id="gaerprotokoll"')&&page.includes('id="probieren"'));
 assert.equal((page.match(/id="onlinekurs"/g)||[]).length,1);
 assert.ok(page.indexOf('id="schnupperlektion"')<page.indexOf('id="onlinekurs"'));
 assert.doesNotMatch(html('/essigakademie/lexikon'),/class="ac-sample"|id="onlinekurs"/);
});
test('Course request uses one explicit email, no payment or paid content in public HTML',()=>{
 const course=html('/essigakademie').match(/<section class="ac-course"[\s\S]*?<\/section>/)[0];
 assert.equal((course.match(/<li>/g)||[]).length,5);
 const href=course.match(/href="(mailto:[^"]+)"/)[1].replaceAll('&amp;','&');
 const draft=new URL(href);
 assert.equal(draft.pathname,EMAIL);
 assert.match(draft.searchParams.get('body'),/einmalig/);
 assert.doesNotMatch(course,/<form|\/cart|checkout|\.pdf|data:application/);
});
