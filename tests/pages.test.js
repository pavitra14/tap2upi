import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeAmount, upiLink } from '../src/lib/upi.js';

const root = resolve(import.meta.dirname, '..');
const read = (rel) => readFileSync(resolve(root, rel), 'utf8');

test('maker page includes closed Direct UPI link block with copy button and guidance', () => {
  const html = read('index.html');
  assert.match(html, /<details class="embed" id="direct-upi">/);
  assert.doesNotMatch(html, /<details[^>]*id="direct-upi"[^>]*\bopen\b/);
  assert.match(html, /<summary>Direct UPI link<\/summary>/);
  assert.match(html, /id="upi-link"/);
  assert.match(html, /id="copy-upi"/);
  assert.match(html, /only works where a UPI app is installed/i);
  assert.match(html, /Linktree and most bio tools won't accept it/i);
});

test('pay page includes closed Direct UPI link block inside pay template', () => {
  const html = read('pay/index.html');
  assert.match(html, /<details class="direct-upi">/);
  assert.doesNotMatch(html, /<details class="direct-upi"[^>]*\bopen\b/);
  assert.match(html, /<summary>Direct UPI link<\/summary>/);
  assert.match(html, /data-slot="upi-link"/);
  assert.match(html, /data-action="copy-upi"/);
  assert.match(html, /only works where a UPI app is installed/i);
  assert.match(html, /Linktree and most bio tools won't accept it/i);
});

test('maker and pay scripts keep raw upi:// display synced with upiLink()', () => {
  const makeJs = read('src/make.js');
  assert.match(makeJs, /upiCode\.textContent\s*=\s*upiLink\(value\)/);
  assert.match(makeJs, /directUpi\.hidden\s*=\s*!ok/);

  const payJs = read('src/pay.js');
  assert.match(payJs, /const link = upiLink\(current\);[\s\S]*payAny\.href = link;[\s\S]*rawUpi\.textContent = link;/);

  // Verify the amount update path used by pay.js changes the raw upi:// link.
  const base = { pa: 'asha@okaxis', pn: 'Asha Rao', cu: 'INR' };
  assert.equal(upiLink(base), 'upi://pay?pa=asha@okaxis&pn=Asha%20Rao&cu=INR');
  const updated = { ...base, am: normalizeAmount('250.5') };
  assert.equal(upiLink(updated), 'upi://pay?pa=asha@okaxis&pn=Asha%20Rao&am=250.50&cu=INR');
});

test('stylesheets wrap and scroll long raw upi:// links on narrow screens', () => {
  const makeCss = read('src/make.css');
  assert.match(makeCss, /\.embed__code[\s\S]*overflow:\s*auto/);
  assert.match(makeCss, /\.embed__code[\s\S]*word-break:\s*break-all/);

  const payCss = read('src/pay.css');
  assert.match(payCss, /\.sheet[\s\S]*min-width:\s*0/);
  assert.match(payCss, /\.direct-upi__code[\s\S]*overflow:\s*auto/);
  assert.match(payCss, /\.direct-upi__code[\s\S]*word-break:\s*break-all/);
});
