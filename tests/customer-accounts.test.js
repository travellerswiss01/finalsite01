import test from 'node:test';
import assert from 'node:assert/strict';
import { shell } from '../src/render.js';

const account = 'https://shopify.com/96795590922/account';

test('The header links to Biottos accounts even without scripts and retains Shop and cart', () => {
  for (const path of ['/', '/sortiment', '/suche', '/warenkorb']) {
    const html = shell('', { path });
    const header = html.match(/<header\b[\s\S]*?<\/header>/)?.[0] ?? '';
    const trigger = header.match(/<a [^>]*\baccount-link\b[^>]*>/)?.[0] ?? '';
    assert.ok(trigger.includes('href="' + account + '"'));
    assert.match(trigger, /aria-label="Mein Kundenkonto"/);
    assert.match(trigger, /aria-controls="AccountSheet"/);
    assert.match(trigger, /aria-haspopup="dialog"/);
    assert.match(header, /class="shop-link" href="\/sortiment"/);
    assert.match(header, /data-cart-open/);
    assert.equal(html.match(/id="AccountSheet"/g)?.length, 1);
  }
});

test('Account actions use the correct hosted destinations without collecting sign-in details locally', () => {
  const sheet = shell('').match(/<dialog [^>]*id="AccountSheet"[\s\S]*?<\/dialog>/)?.[0] ?? '';
  assert.match(sheet, /aria-labelledby="AccountHeading"/);
  assert.match(sheet, /id="AccountHeading">Mein Kundenkonto/);
  assert.match(sheet, /data-account-close/);
  assert.doesNotMatch(sheet, /<(form|input|iframe)\b/i);
  const actions = [...sheet.matchAll(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)];
  assert.deepEqual(actions.map(([, url, label]) => [url, label.replace(/<[^>]*>/g, '').trim()]), [
    [account, 'Anmelden oder Konto erstellen'],
    [account + '/orders', 'Bestellungen'],
    [account + '/profile', 'Profil'],
  ]);
});
