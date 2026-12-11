import assert from 'node:assert/strict';
import test from 'node:test';
import {verifyNativeCartQuantities} from '../src/cart-inventory.js';

const origin = 'https://biottoslaedeli.myshopify.com';
const first = {merchandiseId: 'gid://shopify/ProductVariant/1', quantity: 10};
const second = {merchandiseId: 'gid://shopify/ProductVariant/2', quantity: 20};
const probeCookies = [
  ['Set-Cookie', 'cart=isolated-cart; Path=/; Secure'],
  ['Set-Cookie', '_shopify_analytics=ignored; Path=/; Secure']
];

test('native verification batches a temporary cart and trusts Shopify’s quantities after partial stock rejection', async () => {
  const requests = [];
  const fetchImpl = async (url, options) => {
    const {pathname} = new URL(url);
    requests.push(pathname);
    if (pathname === '/cart/add.js') {
      assert.equal(options.headers.get('cookie'), null);
      assert.deepEqual(JSON.parse(options.body), {items: [{id: '1', quantity: 10}, {id: '2', quantity: 20}]});
      return Response.json({description: 'Stock'}, {status: 422, headers: probeCookies});
    }
    assert.equal(options.headers.get('cookie'), 'cart=isolated-cart');
    return pathname === '/cart.js'
      ? Response.json({token: 'isolated-cart', items: [{variant_id: 1, quantity: 3}]})
      : Response.json({item_count: 0});
  };
  assert.deepEqual(await verifyNativeCartQuantities(origin, [first, second], fetchImpl), [
    {...first, quantity: 3}, {...second, quantity: 0}
  ]);
  assert.deepEqual(requests, ['/cart/add.js', '/cart.js', '/cart/clear.js']);
});

test('native verification does not infer a quantity from a failed authoritative cart read', async () => {
  const requests = [];
  const fetchImpl = async url => {
    const {pathname} = new URL(url);
    requests.push(pathname);
    if (pathname === '/cart/add.js') return Response.json({}, {status: 422, headers: probeCookies});
    if (pathname === '/cart.js') return Response.json({}, {status: 503});
    return Response.json({item_count: 0});
  };
  await assert.rejects(verifyNativeCartQuantities(origin, [first], fetchImpl), /verification failed/);
  assert.deepEqual(requests, ['/cart/add.js', '/cart.js', '/cart/clear.js']);
});

test('an empty response for a different Shopify cart cannot zero the shopper’s quantities', async () => {
  const fetchImpl = async url => {
    const {pathname} = new URL(url);
    if (pathname === '/cart/add.js') return Response.json({}, {status: 422, headers: probeCookies});
    if (pathname === '/cart.js') return Response.json({token: 'other-cart', items: []});
    return Response.json({item_count: 0});
  };
  await assert.rejects(verifyNativeCartQuantities(origin, [first], fetchImpl), /Unexpected Shopify cart session/);
});
