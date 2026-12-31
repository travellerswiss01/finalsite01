// Reviewed against the product photos, package labels and Lädeli price cards.
// The order puts smaller packs first, then the front and back of each pack.
const photos={
 apfelessig:[
  ['rn-image_picker_lib_temp_ff2a8155-abdd-460b-845d-4b608fc97d57.png','100 ml','Vorderseite'],
  ['apfelessig-500ml-vorderseite-weiss.png','500 ml','Vorderseite'],
  ['apfelessig-500ml-rueckseite-weiss.png','500 ml','Rückseite']
 ],
 apfelbalsamico:[
  ['1000007749.png','100 ml','Vorderseite'],
  ['apfelbalsamico-250ml-gerade.png','250 ml','Vorderseite'],
  ['apfelbalsamico-500ml-vorderseite-weiss.png','500 ml','Vorderseite'],
  ['apfelbalsamico-500ml-rueckseite-weiss.png','500 ml','Rückseite']
 ],
 'birnen-balsamico':[['1000007619.png','100 ml','Vorderseite'],['1000006936.png','250 ml','Vorderseite']],
 birnel:[
  ['birnel-250g-vorne-weiss.png','250 g','Vorderseite'],
  ['birnel-rueckseite-weiss.png','250 g','Rückseite'],
  ['1000007755.png','500 g','Vorderseite'],
  ['birnel-glas-rueckseite-weiss.png','500 g','Rückseite']
 ],
 tomatensauce:[
  // The former listing's photo clearly shows the same bottle labelled 500 ml.
  ['1000007620.png','500 ml','Vorderseite'],
  ['tomatensauce-500ml-vorne-weiss.png','500 ml','Vorderseite'],
  ['tomatensauce-500ml-rueckseite-weiss.png','500 ml','Rückseite']
 ],
 'balsamico-duo':[['balsamico-duo-2x100ml-weiss.png','2 × 100 ml','Geschenkset']],
 'birnen-duo':[['birnen-duo-2x100ml.jpg','2 × 100 ml','Geschenkset']],
 'gedorrte-zwetschgen':[['gedoerrte-zwetschgen-geschenkbeutel-weiss.png','80 g','Geschenkbeutel']],
 'hausgemachte-brezeli':[['hausgemachte-brezeli-weiss.png','150 g','Geschenkbeutel']],
 'chli-fii':[['es-troepfli-heimat.webp','3 × 250 ml','Geschenkharassli']],
 'fein-guet':[['geschenksharassli-mittel.png','4 × 250 ml + 100 g','Geschenkharassli']],
 'gross-guet':[['geschenksharass-gross.webp','5 × 250 ml + 100 g + 360 g','Geschenkharass']],
 birnenweggen:[['file-00000000c8b881f49f950be6b84a0cff.png','ca. 400 g','Geschenkverpackung']],
 sussmost:[
  ['Suessmost3Liter_png_aac39a8b-4cca-4513-a7c6-ab01f03f8b45.webp','3 Liter','Beutel'],
  ['Suessmost_Bag_in_Box_5Liter_png_a0fb06cd-ad50-49d2-a702-934a48f39362.webp','5 Liter','Bag-in-Box'],
  ['Suessmost_pasteurisiert_10_Liter_png_39b1b339-b9f9-422d-9f43-90e76bb38402.webp','10 Liter','Bag-in-Box']
 ],
 quittenpunsch:[['quittenpunsch-500ml-vorne-weiss.png','500 ml','Vorderseite'],['quittenpunsch-500ml-rueckseite-weiss.png','500 ml','Rückseite']],
 weihnachtspunsch:[['weihnachtspunsch-500ml-vorderseite-weiss.png','500 ml','Vorderseite'],['weihnachtspunsch-500ml-rueckseite-weiss.png','500 ml','Rückseite']]
};

// These older uploads were replaced after the package in the photo was checked.
const superseded = {
 birnel: ['1000007754.png'],
 'gedorrte-zwetschgen': ['1000010229.png']
};

const quantityPattern = /(?<![a-z0-9])(?:ca\.\s*)?(?:\d+\s*[x×]\s*)?\d+(?:[.,]\d+)?\s*(?:milliliter|kilogramm|gramm|liter|ml|cl|dl|kg|g|l)(?![a-z0-9])/i;
function normalizeQuantity(value) {
 return value.replace(/\s*[x×]\s*/gi, ' × ')
  .replace(/(\d)\s*(milliliter|kilogramm|gramm|liter|ml|cl|dl|kg|g|l)(?![a-z])/gi, (_, digit, unit) => {
   const units = {milliliter:'ml',kilogramm:'kg',gramm:'g',liter:'Liter',l:'Liter'};
   return digit + ' ' + (units[unit.toLowerCase()] || unit.toLowerCase());
  });
}

function defaultQuantity(product) {
 const entries = photos[product.handle] || [];
 const sizes = new Set(entries.map(([,size]) => size));
 if (sizes.size === 1) return entries[0][1];
 if (entries.length || product.variants?.length !== 1) return '';
 const photographed = new Set([...assetMap(product).values()].map(photographedQuantity));
 return photographed.size === 1 ? [...photographed][0] : '';
}

export function variantTitle(product, variant) {
 const title = String(variant?.title || '').trim();
 if (/^default(?: title)?$/i.test(title)) return defaultQuantity(product) || title;
 if (product.handle === 'birnel' && title === '500') return '500 g';
 return title.replace(quantityPattern, normalizeQuantity);
}

export function photoSize(product, variant) {
 if (!variant) return '';
 if (/^default(?: title)?$/i.test(variant.title)) return defaultQuantity(product);
 const match = variantTitle(product, variant).match(quantityPattern);
 return match ? normalizeQuantity(match[0]) : '';
}

function fileName(image) {
 return image?.url?.split(/[?#]/, 1)[0].split('/').at(-1);
}

function photographedQuantity(image) {
 const description = image.altText || '';
 const filename = fileName(image).replace(/[_-]/g, ' ');
 const matches = (description + ' ' + filename).match(new RegExp(quantityPattern, 'gi')) || [];
 const sizes = new Set(matches.map(normalizeQuantity));
 return sizes.size === 1 ? [...sizes][0] : '';
}

function photoDetails(image, product, size, view) {
 const label = [size, view].filter(Boolean).join(' · ');
 return {...image, size, label, altText: [product.title, label].filter(Boolean).join(' · ')};
}

function assetMap(product) {
 const variants = product.variants || [];
 const inputs = [...(product.images || []), product.featuredImage, ...variants.map(v => v.image)];
 const assets = new Map();
 for (const image of inputs) {
  const name = fileName(image);
  if (name && (!assets.has(name) || (!assets.get(name).altText && image.altText))) assets.set(name, image);
 }
 return assets;
}

export function galleryPictures(product) {
 const variants = product.variants || [];
 const assets = assetMap(product);
 if(product.handle==='esig-academy-essigkurs' && !assets.size)return [{url:'https://biottoslaedeli.ch/assets/biottos-josef-apfel-720.webp',width:720,height:464,size:'',label:'Sepp Zehnder',altText:'Sepp mit Apfel und Apfelbalsamico im Lädeli'}];
 const entries = photos[product.handle] || [];
 if (product.handle === 'tomatensauce' && assets.has('1000007620.png')) {
  assets.delete('tomatensauce-500ml-vorne-weiss.png');
 }
 const pictures = [];
 for (const [name, size, view] of entries) {
  if (assets.has(name)) pictures.push(photoDetails(assets.get(name), product, size, view));
  assets.delete(name);
 }
 for (const name of superseded[product.handle] || []) assets.delete(name);
 for (const [name, image] of assets) {
  const evidence = [image.altText, name.replace(/[_-]/g, ' ')].filter(Boolean).join(' ');
  const explicit = photographedQuantity(image);
  const related = variants.filter(v => fileName(v.image) === name);
  const linkedSizes = new Set(related.map(v => photoSize(product, v)));
  const linked = linkedSizes.size === 1 ? [...linkedSizes][0] : '';
  const size = explicit || linked;
  if (!size && entries.length) continue;
  let view = '';
  if (/rück|rueck|back/i.test(evidence)) view = 'Rückseite';
  else if (/vorder|vorne|front/i.test(evidence)) view = 'Vorderseite';
  if (!size) view = ['Gebinde nicht angegeben', view].filter(Boolean).join(' · ');
  pictures.push(photoDetails(image, product, size, view));
 }
 return pictures;
}

