import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HANDLES, HANDLE_SOURCES, suggestUpiId } from '../src/handles.js';

test('every handle has an app, a bank and a dated official source, once', () => {
  assert.equal(new Set(HANDLES.map((h) => h.handle)).size, HANDLES.length);
  for (const h of HANDLES) {
    assert.match(h.handle, /^[a-z0-9]+$/);
    assert.ok(h.app && h.bank, h.handle);
    assert.match(HANDLE_SOURCES[h.source].checked, /^\d{4}-\d\d-\d\d$/, h.handle);
    assert.match(HANDLE_SOURCES[h.source].url, /^https:\/\//);
  }
});

test('suggestUpiId catches typing slips', () => {
  assert.equal(suggestUpiId('asha@okaxs'), 'asha@okaxis'); // missing
  assert.equal(suggestUpiId('asha@okaxiis'), 'asha@okaxis'); // extra
  assert.equal(suggestUpiId('asha@oksbu'), 'asha@oksbi'); // wrong
  assert.equal(suggestUpiId('Asha@okicici'.replace('ici', 'cii')), 'asha@okicici'); // swapped
});

test('suggestUpiId stays quiet for known, short and unrelated handles', () => {
  for (const id of ['asha@okaxis', 'asha@ybl', 'asha@ybi', 'asha@sbi', 'asha@hdfcbank', 'asha@axisbank', 'asha@kotak',
    'asha@brandnewbank', 'asha', '', null]) {
    assert.equal(suggestUpiId(id), null, String(id));
  }
});
