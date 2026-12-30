// Set this tag only after verifying the file and automatic delivery in Shopify.
export const isAcademyCourse=p=>Array.isArray(p?.tags)&&p.tags.includes('essigakademie-download');
export const bookingPath='/essigakademie/buchen';

export function availableCourse(products){
 const courses=products.filter(isAcademyCourse);
 const p=courses[0];
 if(courses.length!==1||p.availableForSale!==true||p.requiresSellingPlan!==false||
    p.title!=='Essig & Balsamico mit Sepp'||!Array.isArray(p.variants)||p.variants.length!==1)return null;
 const [v]=p.variants;
 if(v?.availableForSale!==true||v.requiresShipping!==false||typeof v.id!=='string'||
    !/^gid:\/\/shopify\/ProductVariant\/[1-9]\d{0,19}$/.test(v.id)||
    v.price?.currencyCode!=='CHF'||!/^\d+(?:\.\d{1,2})?$/.test(v.price.amount)||
    !Number.isFinite(Number(v.price.amount))||Number(v.price.amount)<=0)return null;
 return p;
}

export async function courseBooking(req,res,store,origin){
 const back=code=>'/essigakademie?buchung='+code+'#onlinekurs';
 function redirect(url){
  res.writeHead(303,{'Location':url,'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer'});
  res.end();
 }
 if(req.method!=='POST'){
  res.writeHead(405,{'Allow':'POST','Cache-Control':'no-store'});res.end();return;
 }
 if(req.headers.origin!==origin||req.headers['sec-fetch-site']==='cross-site'||
    req.headers['content-type']?.split(';')[0]!=='application/x-www-form-urlencoded'){
  redirect(back('erneut'));return;
 }
 try{
  let body='';
  for await(const part of req){
   body+=part;
   if(body.length>1024){redirect(back('erneut'));return;}
  }
  const fields=new URLSearchParams(body);
  const course=availableCourse(await store.catalog({fresh:true}));
  const v=course?.variants[0];
  if(!v||fields.size!==2||fields.get('variant')!==v.id||fields.get('price')!==Number(v.price.amount).toFixed(2)){
   redirect(back('pruefen'));return;
  }
  // One new checkout. Never read or replace the cookie for the household's shop basket.
  const {cart,warnings}=await store.mutateCart('create',null,{lines:[{merchandiseId:v.id,quantity:1}]});
  const lines=cart.lines.nodes;
  const item=lines[0]?.merchandise;
  const target=new URL(cart.checkoutUrl);
  if(warnings?.length||cart.totalQuantity!==1||lines.length!==1||lines[0].quantity!==1||
     item?.id!==v.id||item.availableForSale!==true||item.requiresShipping!==false||
     item.price?.currencyCode!=='CHF'||Number(item.price.amount)!==Number(v.price.amount)||
     target.origin!=='https://biottoslaedeli.myshopify.com'||target.username||target.password||
     !/^\/(?:checkouts\/|cart\/c\/).+/.test(target.pathname)){
   redirect(back('pruefen'));return;
  }
  redirect(target.href);
 }catch{redirect(back('erneut'));}
}
