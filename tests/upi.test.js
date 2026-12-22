import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  appLink, detectPlatform, formatAmount, initials, isValidUpiId,
  normalizeAmount, parsePayParams, payPageLink, upiLink, upiQuery, validatePayment,
} from '../src/lib/upi.js';

test('isValidUpiId accepts common UPI IDs', () => {
  for (const id of ['asha@okaxis', 'asha.rao@ybl', '9876543210@paytm', 'shop-1@hdfcbank', 'a_b@upi']) {
    assert.equal(isValidUpiId(id), true, id);
  }
});

test('isValidUpiId rejects malformed values', () => {
  for (const id of ['', 'asha', '@okaxis', 'asha@', 'asha@@okaxis', 'a@1bank', 'as ha@okaxis', null, 42]) {
    assert.equal(isValidUpiId(id), false, String(id));
  }
});

test('normalizeAmount cleans input and rejects bad amounts', () => {
  assert.equal(normalizeAmount('250'), '250');
  assert.equal(normalizeAmount('₹ 1,250'), '1250');
  assert.equal(normalizeAmount('99.5'), '99.50');
  assert.equal(normalizeAmount('Rs. 10'), '10');
  assert.equal(normalizeAmount(''), '');
  assert.equal(normalizeAmount(undefined), '');
  assert.equal(normalizeAmount('0'), null);
  assert.equal(normalizeAmount('-5'), null);
  assert.equal(normalizeAmount('1.234'), null);
  assert.equal(normalizeAmount('abc'), null);
});

test('formatAmount uses Indian digit grouping', () => {
  assert.equal(formatAmount('125000'), '1,25,000');
  assert.equal(formatAmount('99.50'), '99.50');
});

test('upiQuery keeps NPCI order, encodes spaces as %20 and keeps @ readable', () => {
  assert.equal(
    upiQuery({ pa: 'asha@okaxis', pn: 'Asha Rao', am: '250', tn: 'Chai & snacks' }),
    'pa=asha@okaxis&pn=Asha%20Rao&am=250&cu=INR&tn=Chai%20%26%20snacks',
  );
});

test('upiLink builds a upi://pay link', () => {
  assert.equal(upiLink({ pa: 'a@ybl', pn: 'A' }), 'upi://pay?pa=a@ybl&pn=A&cu=INR');
});

test('appLink uses each app scheme on iOS', () => {
  const r = { pa: 'a@ybl', pn: 'A', am: '1' };
  assert.equal(appLink('gpay', r), 'tez://upi/pay?pa=a@ybl&pn=A&am=1&cu=INR');
  assert.equal(appLink('phonepe', r), 'phonepe://pay?pa=a@ybl&pn=A&am=1&cu=INR');
  assert.equal(appLink('paytm', r), 'paytmmp://upi/pay?pa=a@ybl&pn=A&am=1&cu=INR');
  assert.throws(() => appLink('nope', r), /Unknown UPI app/);
});

test('payPageLink and parsePayParams round-trip', () => {
  const req = { pa: 'asha@okaxis', pn: 'Asha Rao', am: '250', tn: 'Chai' };
  const link = payPageLink(req, 'https://example.com/pay');
  assert.equal(link, 'https://example.com/pay?pa=asha@okaxis&pn=Asha%20Rao&am=250&tn=Chai');
  assert.deepEqual(parsePayParams(new URL(link).search), req);
  assert.deepEqual(parsePayParams('#pa=a@ybl&pn=A'), { pa: 'a@ybl', pn: 'A' });
});

test('validatePayment reports each problem in plain words', () => {
  const bad = validatePayment({ pa: 'nope', pn: '', am: 'x' });
  assert.equal(bad.ok, false);
  assert.match(bad.errors.pa, /name@bank/);
  assert.ok(bad.errors.pn);
  assert.ok(bad.errors.am);
  const good = validatePayment({ pa: ' Asha@OKAXIS ', pn: ' Asha   Rao ', am: '₹250', tn: 'x'.repeat(80) });
  assert.equal(good.ok, true);
  assert.deepEqual(good.value, { pa: 'asha@okaxis', pn: 'Asha Rao', cu: 'INR', am: '250', tn: 'x'.repeat(50) });
});

test('detectPlatform and initials', () => {
  assert.equal(detectPlatform('Mozilla/5.0 (Linux; Android 14)'), 'android');
  assert.equal(detectPlatform('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)'), 'ios');
  assert.equal(detectPlatform('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 5), 'ios');
  assert.equal(detectPlatform('Mozilla/5.0 (Windows NT 10.0)'), 'desktop');
  assert.equal(initials('Asha Rao'), 'AR');
  assert.equal(initials('asha'), 'A');
  assert.equal(initials(''), '₹');
});

import { normalizeAmountOptions, parseShortLink, shortLink } from '../src/lib/upi.js';

test('normalizeAmountOptions accepts up to four amounts', () => {
  assert.deepEqual(normalizeAmountOptions('50, 100, ₹200'), ['50', '100', '200']);
  assert.deepEqual(normalizeAmountOptions('100,100'), ['100']);
  assert.deepEqual(normalizeAmountOptions(''), []);
  assert.equal(normalizeAmountOptions('1,2,3,4,5'), null);
  assert.equal(normalizeAmountOptions('50, abc'), null);
});

test('validatePayment keeps suggested amounts only when no amount is set', () => {
  assert.deepEqual(validatePayment({ pa: 'a@ybl', pn: 'A', ao: '50,100' }).value.ao, ['50', '100']);
  assert.equal(validatePayment({ pa: 'a@ybl', pn: 'A', am: '10', ao: '50,100' }).value.ao, undefined);
  assert.ok(validatePayment({ pa: 'a@ybl', pn: 'A', ao: 'x' }).errors.ao);
});

test('shortLink builds a readable link and parseShortLink reads it back', () => {
  const base = 'https://example.com';
  assert.equal(shortLink({ pa: 'asha@okaxis', pn: 'asha@okaxis' }, base), 'https://example.com/asha@okaxis');
  const full = { pa: 'asha@okaxis', pn: 'Asha Rao', am: '250', tn: 'Chai & cake' };
  const link = shortLink(full, base);
  assert.equal(link, 'https://example.com/asha@okaxis/250?n=Asha+Rao&t=Chai+%26+cake');
  const u = new URL(link);
  assert.deepEqual(parseShortLink(u.pathname, u.search), full);
  const tip = shortLink({ pa: 'asha@okaxis', pn: 'Asha', ao: ['50', '100'] }, base);
  assert.equal(tip, 'https://example.com/asha@okaxis?n=Asha&o=50,100');
  const t = new URL(tip);
  assert.deepEqual(parseShortLink(t.pathname, t.search), { pa: 'asha@okaxis', pn: 'Asha', ao: '50,100' });
});

test('parseShortLink ignores paths that are not short links', () => {
  assert.equal(parseShortLink('/pay'), null);
  assert.equal(parseShortLink('/asha'), null);
  assert.equal(parseShortLink('/asha@okaxis/abc'), null);
  assert.equal(parseShortLink('/asha@okaxis/250/extra'), null);
  assert.equal(parseShortLink('/%E0%A4%A'), null);
  assert.deepEqual(parseShortLink('/Asha@OKAXIS/'), { pa: 'asha@okaxis', pn: 'asha@okaxis' });
});
