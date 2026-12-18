import test from 'node:test';
import assert from 'node:assert/strict';
import { shell } from '../src/render.js';

const account = 'https://shopify.com/96795590922/account';
const locale = '?locale=de&amp;region_country=CH';

test('The header links to Biottos accounts even without scripts and retains Shop and cart', () => {
  for (const path of ['/', '/sortiment', '/suche', '/warenkorb']) {
    const html = shell('', { path });
    const header = html.match(/<header\b[\s\S]*?<\/header>/)?.[0] ?? '';
    const trigger = header.match(/<a [^>]*\baccount-link\b[^>]*>/)?.[0] ?? '';
    assert.ok(trigger.includes('href="' + account + locale + '"'));
    assert.match(trigger, /aria-label="Mein Kundenkonto \(neues Fenster oder Tab\)"/);
    assert.doesNotMatch(trigger, /aria-haspopup|aria-controls|data-account-menu/);
    const menu = html.match(/<footer\b[\s\S]*?<a [^>]*data-account-menu[^>]*>/)?.[0] ?? '';
    assert.match(menu, /aria-controls="AccountSheet"/);
    assert.match(menu, /aria-haspopup="dialog"/);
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
    [account + locale, 'Anmelden oder Konto erstellen'],
    [account + '/orders' + locale, 'Bestellungen'],
    [account + '/profile' + locale, 'Profil'],
  ]);
});

test('All account links preserve the shop in the original tab, including the footer and no-script fallback', () => {
  const html = shell('');
  const links = [...html.matchAll(/<a [^>]*href="([^"]+)"[^>]*>/g)].filter(([, href]) => href.startsWith(account));
  assert.equal(links.length, 6); // Header, mobile drawer, footer and three account actions.
  for (const [link] of links) {
    assert.match(link, /data-account-window/);
    assert.match(link, /target="_blank"/);
    assert.match(link, /rel="noopener noreferrer"/);
    assert.match(link, /referrerpolicy="no-referrer"/);
  }
  assert.match(html, /id="AccountInfo"[^>]*>[^<]*neuen Fenster oder Tab/);
  assert.match(html, /aria-label="Mein Kundenkonto \(neues Fenster oder Tab\)"/);
  assert.doesNotMatch(html, /<a [^>]*class="shop-link"[^>]*target="_blank"/);
});

test('The optional account menu shows the original logo and explains email access', () => {
  const sheet = shell('').match(/<dialog [^>]*id="AccountSheet"[\s\S]*?<\/dialog>/)?.[0] ?? '';
  assert.match(sheet, /<img [^>]*src="\/assets\/logo-420.webp"[^>]*alt="Biottos Lädeli"/);
  assert.match(sheet, /E-Mail-Adresse/);
  assert.match(sheet, /Code/);
  assert.match(sheet, /kein Passwort/);
});

test('German and English account links preserve the Swiss region for all actions', () => {
  for (const [language, expected] of [['de-CH','de'],['en','en']]) {
    const links = [...shell('', { language }).matchAll(/href="([^"]+)" data-account-window/g)];
    assert.equal(links.length, 6); // Header, mobile drawer, footer and three account actions.
    for (const [, href] of links) {
      const url = new URL(href.replaceAll('&amp;', '&'));
      assert.equal(url.origin, 'https://shopify.com');
      assert.deepEqual([...url.searchParams], [['locale', expected], ['region_country', 'CH']]);
    }
  }
});
