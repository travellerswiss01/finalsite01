import test from 'node:test';
import assert from 'node:assert/strict';
import {galleryPictures, photoSize, variantTitle} from '../src/gallery.js';

const image = (name, altText='') => ({url:'https://cdn.shopify.com/files/'+name, altText});
const variant = (title, image=null) => ({title,image});

test('each single-size product shows its pack contents on the photo and as the default size', () => {
 const cases = [
  ['hausgemachte-brezeli','hausgemachte-brezeli-weiss.png','150 g'],
  ['gedorrte-zwetschgen','gedoerrte-zwetschgen-geschenkbeutel-weiss.png','80 g'],
  ['birnenweggen','file-00000000c8b881f49f950be6b84a0cff.png','ca. 400 g'],
  ['chli-fii','es-troepfli-heimat.webp','3 × 250 ml'],
  ['fein-guet','geschenksharassli-mittel.png','4 × 250 ml + 100 g'],
  ['gross-guet','geschenksharass-gross.webp','5 × 250 ml + 100 g + 360 g'],
  ['quittenpunsch','quittenpunsch-500ml-rueckseite-weiss.png','500 ml']
 ];
 for(const [handle, name, size] of cases){
  const sold = variant('Default Title');
  const product = {handle,title:handle,images:[image(name)],variants:[sold]};
  const [picture] = galleryPictures(product);
  assert.equal(variantTitle(product,sold),size);
  assert.equal(photoSize(product,sold),size);
  assert.equal(picture.size,size);
  assert.ok(picture.label.startsWith(size));
  assert.ok(picture.altText.includes(size));
 }
});

test('new photo-specific sizes survive alongside known photos and ambiguous shared uploads are not mislabeled', () => {
 const small = image('1000007749.png');
 const newFront = image('new-front.webp', 'Apfelbalsamico 250 ml – Vorderseite');
 const shared = image('summer.webp');
 const product = {handle:'apfelbalsamico',title:'Apfelbalsamico',images:[small,newFront,shared],
  variants:[variant('100ml',shared),variant('250 ml',shared)]};
 assert.deepEqual(galleryPictures(product).map(({label})=>label),['100 ml · Vorderseite','250 ml · Vorderseite']);
});

test('bundle counts normalise with their units and Süssmost keeps its litre selector contract',()=>{
 const duo = {handle:'balsamico-duo'};
 assert.equal(photoSize(duo,variant('2x250ml')),'2 × 250 ml');
 assert.equal(variantTitle({handle:'sussmost'},variant('5 Liter')),'5 Liter');
 assert.equal(photoSize({handle:'birnel'},variant('500')),'500 g');
});

test('fallback exposes a supported size for a default variant and does not parse numbers inside identifiers',()=>{
 const front = image('item-front.webp','Saft 750 ml · Vorderseite');
 const back = image('item-750ml-back.webp','Saft · Rückseite');
 const sold = variant('Default Title');
 const p = {handle:'new',title:'Saft',variants:[sold],images:[front,back]};
 assert.equal(photoSize(p,sold),'750 ml');
 const opaque = {...p,images:[image('blob9af101l.webp','Rückseite')]};
 assert.equal(photoSize(opaque,sold),'');
 assert.equal(galleryPictures(opaque)[0].label,'Gebinde nicht angegeben · Rückseite');
});
