const sessionCookies = new Set(['cart', 'cart_currency']);

function collectCartCookies(headers, cookies) {
  const values = headers.getSetCookie?.() ?? headers.getAll?.('Set-Cookie') ?? [];
  for (const value of values) {
    const pair = value.split(';', 1)[0];
    const separator = pair.indexOf('=');
    if (separator < 1) continue;
    const name = pair.slice(0, separator);
    if (sessionCookies.has(name)) cookies.set(name, pair.slice(separator + 1));
  }
}

export async function verifyNativeCartQuantities(origin, lines, fetchImpl = fetch) {
  const cookies = new Map();
  const signal = AbortSignal.timeout(3500);
  const requested = new Map(lines.map(line => [line.merchandiseId.split('/').pop(), line.quantity]));

  const request = async (path, body, requestSignal = signal) => {
    const headers = new Headers({'Accept': 'application/json'});
    if (body) headers.set('Content-Type', 'application/json');
    if (cookies.size) headers.set('Cookie', [...cookies].map(([name, value]) => `${name}=${value}`).join('; '));
    const response = await fetchImpl(origin + path, {
      method: body ? 'POST' : 'GET', headers, redirect: 'error', signal: requestSignal,
      ...(body ? {body: JSON.stringify(body)} : {})
    });
    collectCartCookies(response.headers, cookies);
    return response;
  };

  try {
    const items = [...requested].map(([id, quantity]) => ({id, quantity}));
    const added = await request('/cart/add.js', {items});
    if (!cookies.get('cart')) throw new Error('Missing Shopify cart session');
    let itemsResult;
    if (added.status === 422) {
      await added.body?.cancel();
      const current = await request('/cart.js');
      if (!current.ok) throw new Error('Shopify cart verification failed');
      const nativeCart = await current.json();
      if (nativeCart.token !== decodeURIComponent(cookies.get('cart'))) throw new Error('Unexpected Shopify cart session');
      itemsResult = nativeCart.items;
    } else if (added.ok) {
      itemsResult = (await added.json()).items;
    } else {
      throw new Error('Shopify cart creation failed');
    }

    if (!Array.isArray(itemsResult)) throw new Error('Invalid Shopify cart quantities');
    const accepted = new Map();
    for (const item of itemsResult) {
      const id = String(item.variant_id ?? item.id);
      const requestedQuantity = requested.get(id);
      if (!Number.isInteger(requestedQuantity)) continue;
      if (!Number.isInteger(item.quantity) || item.quantity < 1) throw new Error('Invalid Shopify line quantity');
      const count = (accepted.get(id) || 0) + item.quantity;
      if (count > requestedQuantity) throw new Error('Unexpected Shopify line quantity');
      accepted.set(id, count);
    }
    if (added.ok && accepted.size !== requested.size) throw new Error('Incomplete Shopify cart quantities');
    return lines.map(line => ({
      merchandiseId: line.merchandiseId,
      quantity: accepted.get(line.merchandiseId.split('/').pop()) || 0
    }));
  } finally {
    if (cookies.get('cart')) {
      // This ephemeral jar has no contact details and is never shared with a buyer.
      try {
        const cleared = await request('/cart/clear.js', {}, AbortSignal.timeout(1000));
        await cleared.body?.cancel();
      } catch {
        // Shopify expires unreachable anonymous carts independently of the storefront.
      }
    }
  }
}
