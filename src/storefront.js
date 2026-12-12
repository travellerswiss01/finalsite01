import * as queries from './queries.js';
import {academyContentQuery,academyOverrides} from './academy/content.js';

export class StorefrontError extends Error {
  constructor(message, status = 502, details = []) { super(message); this.status = status; this.details = details; }
}
// Keep the former 450 ml SKU in Shopify for order history, not in this shop.
function publishedProduct(product){
 const variants=product.variants.nodes;
 if(product.handle!=='tomatensauce')return {...product,variants,images:product.images.nodes};
 const current=variants.filter(v=>/^500\s*ml$/i.test(v.title.trim()) || (/^250\s*ml$/i.test(v.title.trim()) && v.availableForSale && Number(v.price?.amount)>0));
 if(!current.length)return null;
 return {...product,variants:current,availableForSale:current.some(v=>v.availableForSale),
  title:current.length===1?'Tomatensauce '+current[0].title.trim():'Tomatensauce',description:'Hausgemachte Tomatensauce aus sonnengereiften Thurgauer Tomaten.'+(current.length===1?' Inhalt: '+current[0].title.trim()+'.':' Erhältlich in 250 ml und 500 ml.'),
  featuredImage:current[0].image||product.featuredImage,images:product.images.nodes};
}
export function createStorefront({domain = process.env.SHOPIFY_STORE_DOMAIN || 'biottoslaedeli.myshopify.com', version = process.env.SHOPIFY_API_VERSION || '2026-10', token = process.env.SHOPIFY_STOREFRONT_TOKEN, fetchImpl = fetch, cacheMs = 30000} = {}) {
  if (!/^[a-z0-9][a-z0-9-]*\.myshopify\.com$/i.test(domain)) throw new Error('Ungültige Shopify-Domain.');
  if (!/^20\d{2}-(01|04|07|10)$/.test(version)) throw new Error('Ungültige API-Version.');
  const endpoint = `https://${domain}/api/${version}/graphql.json`;
  let cachedCatalog, expires = 0, pending;
  async function graphql(query, variables = {}, {cartOperation=false, timeout=15000}={}) {
    let response;
    try {
      response = await fetchImpl(endpoint, {method:'POST', headers:{'Content-Type':'application/json', ...(token && !cartOperation ? {'X-Shopify-Storefront-Access-Token':token} : {})}, body:JSON.stringify({query,variables}), signal:AbortSignal.timeout(timeout)});
    } catch { throw new StorefrontError('Der Onlineshop ist momentan nicht erreichbar. Bitte versuche es später erneut.', 503); }
    let payload;
    try { payload = await response.json(); } catch { throw new StorefrontError('Der Onlineshop hat keine gültige Antwort geliefert.'); }
    if (!response.ok || payload.errors?.length || !payload.data) throw new StorefrontError('Die Verbindung zum Onlineshop ist unterbrochen.', response.status === 429 ? 503 : 502);
    return payload.data;
  }
  const inventory = new Map();
  let nextInventoryLookup = 0;
  function withKnownInventory(variant) {
    const stock = inventory.get(variant?.id);
    return Number.isInteger(stock?.quantity) && stock.expires > Date.now()
      ? {...variant,quantityAvailable:stock.quantity}
      : variant;
  }
  async function loadInventory(variants) {
    if (!token || Date.now() < nextInventoryLookup) return;
    const now = Date.now();
    const ids = [...new Set(variants.map(variant=>variant?.id).filter(id=>id?.startsWith('gid://shopify/ProductVariant/')))]
      .filter(id=>!(inventory.get(id)?.expires > now));
    try {
      await Promise.all(Array.from({length:Math.ceil(ids.length/250)},async (_,batch)=>{
        const requested=ids.slice(batch*250,(batch+1)*250);
        const {nodes}=await graphql(queries.PRODUCT_INVENTORY,{ids:requested},{timeout:1500});
        const expires=Date.now()+8000;
        const stocks=new Map((nodes || []).filter(node=>node?.id).map(node=>[node.id,node.quantityAvailable]));
        for(const id of requested){
          const available=stocks.get(id);
          const quantity=Number.isInteger(available)&&available>=0?available:null;
          inventory.set(id,{quantity,expires});
        }
      }));
    }catch{
      // This separate query can be denied even when the catalog scope works.
      nextInventoryLookup=Date.now()+30000;
    }
  }
  function cartWithKnownInventory(value) {
    if (!value || !inventory.size) return value;
    return {...value,lines:{...value.lines,nodes:value.lines.nodes.map(line=>
      ({...line,merchandise:withKnownInventory(line.merchandise)}))}};
  }
  async function loadCatalog() {
    const products = []; const productIds = new Set(); const cursors = new Set(); let after = null;
    do {
      const data = await graphql(queries.CATALOG, {after});
      const connection = data.products;
      for (const product of connection.nodes) {
        if (productIds.has(product.id)) continue;
        productIds.add(product.id);
        let variantAfter = product.variants.pageInfo.hasNextPage ? product.variants.pageInfo.endCursor : null;
        const variantCursors = new Set();
        while (variantAfter) {
          if (variantCursors.has(variantAfter)) throw new StorefrontError('Die Varianten konnten nicht vollständig geladen werden.');
          variantCursors.add(variantAfter);
          const next = await graphql(queries.VARIANTS,{id:product.id,after:variantAfter});
          if (!next.product) throw new StorefrontError('Ein Produkt wurde während des Ladens geändert. Bitte erneut laden.');
          product.variants.nodes.push(...next.product.variants.nodes);
          variantAfter = next.product.variants.pageInfo.hasNextPage ? next.product.variants.pageInfo.endCursor : null;
        }
        if (!product.variants.nodes.length) continue;
        const normalized=publishedProduct(product);
        if(normalized) products.push(normalized);
      }
      after = connection.pageInfo.hasNextPage ? connection.pageInfo.endCursor : null;
      if (after && cursors.has(after)) throw new StorefrontError('Der Katalog konnte nicht vollständig geladen werden.');
      if (connection.pageInfo.hasNextPage && !after) throw new StorefrontError('Der Katalog konnte nicht vollständig geladen werden.');
      if (after) cursors.add(after);
    } while (after);
    return products;
  }
  async function catalog({fresh=false,includeInventory=false}={}) {
    if (fresh || !cachedCatalog || Date.now()>=expires) {
      if (!pending) pending=loadCatalog().then(products=>{cachedCatalog=products;expires=Date.now()+cacheMs;return products;}).finally(()=>pending=null);
      await pending;
    }
    const products=cachedCatalog;
    if (!includeInventory || !token) return products;
    await loadInventory(products.flatMap(product=>product.variants));
    return products.map(product=>({...product,variants:product.variants.map(withKnownInventory)}));
  }
  async function cart(id,{includeInventory=false}={}) {
    if (!id) return null;
    const data=await graphql(queries.CART,{id},{cartOperation:true});
    if (includeInventory && data.cart) await loadInventory(data.cart.lines.nodes.map(line=>line.merchandise));
    return cartWithKnownInventory(data.cart);
  }
  async function mutateCart(action, id, variables={}, {timeout=15000}={}) {
    const operations={create:[queries.CREATE_CART,'cartCreate'],add:[queries.ADD_LINES,'cartLinesAdd'],update:[queries.UPDATE_LINES,'cartLinesUpdate'],remove:[queries.REMOVE_LINES,'cartLinesRemove'],note:[queries.CART_NOTE_UPDATE,'cartNoteUpdate']};
    const operation=operations[action];if(!operation)throw new StorefrontError('Ungültige Warenkorbaktion.',400);
    // These cart operations use Shopify's public Storefront access and cart keys.
    const data=await graphql(operation[0],{...(id?{cartId:id}:{}),...variables},{cartOperation:true,timeout});const result=data[operation[1]];
    if (result.userErrors?.length) throw new StorefrontError(result.userErrors.map(e=>e.message).join(' '),422,result.userErrors);
    if (!result.cart) throw new StorefrontError('Der Warenkorb konnte nicht aktualisiert werden.');
    if(result.cart.lines.pageInfo.hasNextPage)throw new StorefrontError('Der Warenkorb enthält zu viele Positionen. Bitte fahre zur Kasse fort.',422);
    return {cart:cartWithKnownInventory(result.cart),warnings:result.warnings||[]};
  }
  async function validateCartQuantities(lines) {
    let probe;
    try {
      // A temporary Storefront cart validates stock independently of the shopper's session.
      probe = (await mutateCart('create',null,{lines},{timeout:2500})).cart;
      const accepted = new Map();
      for (const line of probe.lines.nodes) {
        const id=line.merchandise.id;
        const quantity=line.quantity;
        if(!Number.isInteger(quantity)||quantity<1)throw new Error('Invalid Shopify cart quantity');
        accepted.set(id,(accepted.get(id)||0)+quantity);
      }
      return lines.map(line=>{
        const quantity=accepted.get(line.merchandiseId)||0;
        if(quantity>line.quantity)throw new Error('Unexpected Shopify cart quantity');
        return {merchandiseId:line.merchandiseId,quantity};
      });
    } catch {
      throw new StorefrontError('Der Lagerbestand konnte gerade nicht überprüft werden.',503);
    } finally {
      const lineIds=probe?.lines.nodes.map(line=>line.id);
      if(probe?.id&&lineIds.length)await mutateCart('remove',probe.id,{lineIds},{timeout:1000}).catch(()=>{});
    }
  }
  let cachedShop;
  async function shop() { if(!cachedShop)cachedShop=graphql(queries.SHOP).then(d=>d.shop).catch(()=>{cachedShop=null;return null;});return cachedShop; }
  let editorial = {}, editorialExpires = 0, editorialRequest;
  async function academyContent() {
    if (Date.now()<editorialExpires) return editorial;
    if (!editorialRequest) editorialRequest = graphql(academyContentQuery,{},{timeout:2200})
      .then(data=>{ editorial=academyOverrides(data); editorialExpires=Date.now()+300000; })
      .catch(()=>{ editorialExpires=Date.now()+30000; })
      .finally(()=>{ editorialRequest=null; });
    await editorialRequest;
    return editorial;
  }
  return {domain,version,catalog,cart,mutateCart,validateCartQuantities,shop,academyContent};
}
