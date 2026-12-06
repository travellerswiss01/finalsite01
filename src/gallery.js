// Reviewed against the original product photos. Order: smaller size first, then front/back.
const photos={
 apfelessig:[
  ['rn-image_picker_lib_temp_ff2a8155-abdd-460b-845d-4b608fc97d57.png','100 ml','Vorderseite'],
  ['apfelessig-500ml-vorderseite-weiss.png','500 ml','Vorderseite'],
  ['apfelessig-500ml-rueckseite-weiss.png','500 ml','Rückseite']
 ],
 apfelbalsamico:[
  ['1000007749.png','100 ml','Vorderseite'],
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
  ['tomatensauce-500ml-vorne-weiss.png','500 ml','Vorderseite'],
  ['tomatensauce-500ml-rueckseite-weiss.png','500 ml','Rückseite']
 ],
 'balsamico-duo':[['balsamico-duo-2x100ml-weiss.png','2 × 100 ml','Geschenkset']],
 'birnen-duo':[['birnen-duo-2x100ml.jpg','2 × 100 ml','Geschenkset']],
 'gedorrte-zwetschgen':[['gedoerrte-zwetschgen-geschenkbeutel-weiss.png','','Geschenkbeutel']],
 'hausgemachte-brezeli':[['hausgemachte-brezeli-weiss.png','','Geschenkbeutel']],
 'chli-fii':[['es-troepfli-heimat.webp','','Geschenkharassli']],
 'fein-guet':[['geschenksharassli-mittel.png','','Geschenkharassli']],
 'gross-guet':[['geschenksharass-gross.webp','','Geschenkharass']],
 birnenweggen:[['file-00000000c8b881f49f950be6b84a0cff.png','','Geschenkverpackung']],
 quittenpunsch:[['quittenpunsch-500ml-vorne-weiss.png','500 ml','Vorderseite'],['quittenpunsch-500ml-rueckseite-weiss.png','500 ml','Rückseite']],
 weihnachtspunsch:[['weihnachtspunsch-500ml-vorderseite-weiss.png','500 ml','Vorderseite'],['weihnachtspunsch-500ml-rueckseite-weiss.png','500 ml','Rückseite']]
};
export function variantTitle(product,variant){
 const title=variant?.title||'';
 if(product.handle==='birnel'&&title==='500')return '500 g';
 return title.replace(/(\d)\s*(ml|g)\b/gi,'$1 $2');
}
export function photoSize(product,variant){
 if(!Object.hasOwn(photos,product.handle)||product.variants.length<2)return '';
 return variantTitle(product,variant);
}
export function galleryPictures(product){
 const isReviewed=Object.hasOwn(photos,product.handle);
 const inputs=[...(product.images||[]),product.featuredImage,...product.variants.map(v=>v.image)].filter(img=>img?.url);
 const name=img=>img.url.split('?')[0].split('/').at(-1);
 const assets=new Map(inputs.map(img=>[name(img),img]));
 const reviewed=isReviewed?photos[product.handle].filter(([key])=>assets.has(key)):[];
 if(reviewed.length)return reviewed.map(([key,size,view])=>{
  const label=[size,view].filter(Boolean).join(' · ');
  return {...assets.get(key),size,label,altText:`${product.title} · ${label}`};
 });
 return [...assets.values()].map(img=>({...img,size:'',label:/rück|rueck|back/i.test(img.altText||img.url)?'Rückseite':/vorder|vorne|front/i.test(img.altText||img.url)?'Vorderseite':product.title}));
}
