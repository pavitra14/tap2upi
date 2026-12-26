import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import preview from '../nginx/preview.js';

const { titleFor } = preview;

test('short and long links get the amount and payee', () => {
  assert.equal(titleFor('/asha@okaxis/250', 'n=Asha+Rao'), 'Pay ₹250 to Asha Rao');
  assert.equal(titleFor('/asha@okaxis/125000.5', ''), 'Pay ₹1,25,000.50 to asha@okaxis');
  assert.equal(titleFor('/pay', 'pa=asha@okaxis&pn=Asha%20Rao&am=99.50'), 'Pay ₹99.50 to Asha Rao');
});

test('no amount means no empty rupee sign', () => {
  assert.equal(titleFor('/asha@okaxis', ''), 'Pay asha@okaxis with UPI');
  assert.equal(titleFor('/pay', 'pa=asha@okaxis&am=0'), 'Pay asha@okaxis with UPI');
});

test('a name cannot get out of its tag', () => {
  for (const name of ['"><script>alert(1)</script>', "' onload='x", '&quot;>', '<!--', '`']) {
    const title = titleFor('/asha@okaxis/250', `n=${encodeURIComponent(name)}`);
    assert.ok(!/[<>"'`]/.test(title), title);
    assert.ok(!/&(?!#\d+;)/.test(title), title);
  }
  assert.ok(!/[<>"]/.test(titleFor('/pay', 'pa=%22%3E%3Cb%3E@okaxis')));
});

test('line breaks and text-direction tricks are dropped, and long names are cut', () => {
  assert.equal(titleFor('/asha@okaxis', `n=${encodeURIComponent('\u202Eevil\r\nX-Header: 1')}`), 'Pay evil X-Header: 1 with UPI');
  assert.equal(titleFor('/asha@okaxis', `n=${'a'.repeat(500)}`), `Pay ${'a'.repeat(60)} with UPI`);
});

test('bank account numbers and broken addresses are never shown', () => {
  assert.equal(titleFor('/123456789012@HDFC0001234.ifsc.npci/5', ''), 'Pay ₹5 to a bank account');
  assert.equal(titleFor('/pay', ''), 'Pay with UPI');
  assert.equal(titleFor('/pay', 'pa=nope'), 'Pay with UPI');
  assert.equal(titleFor('/asha@okaxis', 'n=%ZZ'), 'Pay asha@okaxis with UPI');
});

test('the tag that nginx fills in is still in the pay page', () => {
  const tag = readFileSync(new URL('../nginx.conf', import.meta.url), 'utf8').match(/sub_filter '([^']+)'/)[1];
  assert.ok(readFileSync(new URL('../pay/index.html', import.meta.url), 'utf8').includes(tag));
});
