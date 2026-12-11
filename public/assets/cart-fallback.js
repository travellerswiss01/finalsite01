import {clampQuantity, quantityBounds} from './cart-quantity.js?v=1';

const variantPrefix = 'gid://shopify/ProductVariant/';
const maximumLines = 50;
const storageKey = 'biottos-cart-selection';
const noteKey = 'biottos-cart-greeting';
const lifetime = 10 * 24 * 60 * 60 * 1000;

export function cartVariantId(value) {
  const id = String(value ?? '').replace(/^gid:\/\/shopify\/ProductVariant\//, '');
  return /^\d{1,20}$/.test(id) ? variantPrefix + id : '';
}

function validLine({merchandiseId, quantity} = {}) {
  return Boolean(cartVariantId(merchandiseId)) && Number.isInteger(quantity) && quantity >= 1 && quantity <= 250;
}

function selectionError(message) {
  return Object.assign(new Error(message), {status: 422});
}

export function shopifyCartUrl(lines, {cartPage = false, note = ''} = {}) {
  if (!lines.length || lines.length > maximumLines || !lines.every(validLine)) return null;
  const pairs = lines.map(({merchandiseId, quantity}) => cartVariantId(merchandiseId).slice(variantPrefix.length) + ':' + quantity);
  const query = new URLSearchParams();
  if (cartPage) query.set('storefront', 'true');
  if (note) query.set('note', note);
  return 'https://biottoslaedeli.myshopify.com/cart/' + pairs.join(',') + (query.size ? '?' + query : '');
}

export function createFallbackCart(loadCatalog) {
  let selection = null;
  let note = '';
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved?.expires > Date.now() && Array.isArray(saved?.lines) && saved.lines.length <= maximumLines && saved.lines.every(validLine)) {
      selection = new Map(saved.lines.map(line => [cartVariantId(line.merchandiseId), line.quantity]));
    }
  } catch {
    // The drawer still works when storage is unavailable.
  }
  try {
    if (selection?.size) note = sessionStorage.getItem(noteKey) || '';
  } catch {
    // A greeting can still be passed to checkout in the current page.
  }
  let catalog;

  function save(next, nextNote) {
    selection = next;
    note = nextNote;
    try {
      localStorage.setItem(storageKey, JSON.stringify({
        expires: Date.now() + lifetime,
        lines: [...next].map(([merchandiseId, quantity]) => ({merchandiseId, quantity}))
      }));
    } catch {
      // Keep the selection in memory for the current page.
    }
    try {
      if (note) sessionStorage.setItem(noteKey, note);
      else sessionStorage.removeItem(noteKey);
    } catch {
      // Keep the greeting in memory for the current page.
    }
  }

  async function variants() {
    catalog ??= Promise.resolve().then(loadCatalog).then(products => new Map(products.flatMap(product =>
      product.variants.map(variant => [variant.id, {...variant,
        image: Object.hasOwn(variant, 'cartImage') ? variant.cartImage : variant.image || product.featuredImage,
        product: {title: product.title, handle: product.handle}
      }])
    ))).catch(error => {
      catalog = null;
      throw error;
    });
    return catalog;
  }

  const purchasable = variant => variant?.availableForSale && Number(variant.price?.amount) > 0;

  async function changeQuantities(changes, existingCart) {
    const next = new Map(selection || existingCart?.lines.nodes.map(line => [line.merchandise.id, line.quantity]) || []);
    const current = next.size ? await variants() : new Map();
    const warnings = [];
    for (const [id, quantity] of changes) {
      if (!next.has(id)) throw new Error('Diese Position ist nicht mehr im Warenkorb.');
      if (!quantity) {
        next.delete(id);
        continue;
      }
      const variant = current.get(id);
      const allowed = clampQuantity(quantity, quantityBounds(variant));
      if (allowed === null || !purchasable(variant)) throw selectionError('Diese Variante ist momentan nicht verfügbar.');
      if (allowed < quantity) warnings.push({message: `Für ${variant.product.title} sind derzeit höchstens ${allowed} Stück möglich.`});
      next.set(id, allowed);
    }
    const nextNote = next.size ? (selection ? note : existingCart?.note || '') : '';
    const result = await view(next, nextNote);
    result.warnings.push(...warnings);
    save(next, nextNote);
    return result;
  }

  async function view(next, currentNote) {
    const current = next.size ? await variants() : new Map();
    const lines = [];
    const warnings = [];
    let totalQuantity = 0;
    let subtotal = 0;
    for (const [id, quantity] of next) {
      const merchandise = current.get(id);
      if (!purchasable(merchandise) || clampQuantity(quantity, quantityBounds(merchandise)) !== quantity) {
        warnings.push({message: 'Eine früher ausgewählte Variante ist momentan nicht verfügbar. Bitte entferne sie oder ändere deine Auswahl.'});
      }
      const amount = Math.round(Number(merchandise?.price?.amount || 0) * 100) * quantity;
      lines.push({id, quantity, merchandise: merchandise || {
        title: '', product: {title: 'Nicht verfügbare Variante', handle: ''}
      }, cost: {totalAmount: {amount: String(amount / 100), currencyCode: 'CHF'}}});
      totalQuantity += quantity;
      subtotal += amount;
    }
    const checkoutUrl = warnings.length ? null : shopifyCartUrl([...next].map(([merchandiseId, quantity]) => ({merchandiseId, quantity})), {note: currentNote});
    return {cart: {totalQuantity, checkoutUrl, lines: {nodes: lines},
      note: currentNote, cost: {subtotalAmount: {amount: String(subtotal / 100), currencyCode: 'CHF'}}}, warnings};
  }

  return {
    get active() { return selection !== null; },
    read() { return view(selection || new Map(), note); },
    async add(lines, existingCart, greetingCard = '') {
      if (!lines.length || !lines.every(validLine)) throw selectionError('Bitte prüfe Produktauswahl und Mengen.');
      if (Array.from(greetingCard).length > 500) throw selectionError('Der Grusstext darf höchstens 500 Zeichen lang sein.');
      const current = await variants();
      const next = new Map(selection || existingCart?.lines.nodes.map(line => [line.merchandise.id, line.quantity]) || []);
      const warnings = [];
      for (const line of lines) {
        const id = cartVariantId(line.merchandiseId);
        const variant = current.get(id);
        if (!purchasable(variant)) throw selectionError('Diese Variante ist momentan nicht verfügbar.');
        const quantity = (next.get(id) || 0) + line.quantity;
        if (quantity > 250) throw selectionError('Bitte wähle höchstens 250 Stück dieser Variante.');
        const allowed = clampQuantity(quantity, quantityBounds(variant));
        if (allowed === null) throw selectionError('Diese Variante ist momentan nicht verfügbar.');
        if (allowed < quantity) warnings.push({message: `Für ${variant.product.title} sind derzeit höchstens ${allowed} Stück möglich.`});
        next.set(id, allowed);
      }
      if (next.size > maximumLines) throw selectionError('Der Warenkorb kann höchstens 50 verschiedene Varianten enthalten.');
      const nextNote = [selection ? note : existingCart?.note, greetingCard && `Grusskarte:\n${greetingCard}`].filter(Boolean).join('\n\n');
      if (new URLSearchParams({note: nextNote}).toString().length > 5000) throw selectionError('Die Grusskarten sind zusammen zu lang. Bitte kürze deinen Grusstext.');
      const result = await view(next, nextNote);
      result.warnings.push(...warnings);
      save(next, nextNote);
      return result;
    },
    change(id, quantity) { return changeQuantities([[id,quantity]]); },
    changeQuantities
  };
}
