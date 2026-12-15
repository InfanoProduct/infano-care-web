import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  parseChoices, lifetime, marketingPage, parentAudience, trackMarketing,
  trackPaidOrder, connectMarketing, clearConversionMarkers,
} from '../src/lib/marketing-events.ts';

test('consent defaults off, is versioned and expires', () => {
  const at = Date.now();
  const valid = { analytics: true, ads: false, at, version: 1 };
  const raw = JSON.stringify(valid);
  assert.deepEqual(parseChoices(raw, at), { at, analytics: true, ads: false });
  for (const change of [{ at: at + 1 }, { version: 2 }, { ads: 'true' }, { analytics: undefined }]) {
    assert.equal(parseChoices(JSON.stringify({ ...valid, ...change }), at), null);
  }
  assert.equal(parseChoices(raw, at + lifetime), null);
  assert.equal(parseChoices('{'), null);
  assert.equal(parseChoices(null), null);
});

test('route inventory agrees with the allowlist, including regional rewrites', () => {
  const csv = readFileSync(new URL('../docs/phase1-routes.csv', import.meta.url), 'utf8');
  for (const line of csv.trim().split(/\r?\n/).slice(1)) {
    const [route, , status] = line.split(',');
    const path = route.replace(/\[\w+\]/g, 'sample');
    for (const prefix of ['', '/en-us', '/fr', '/en-uk', '/en-fr']) {
      assert.equal(!!marketingPage(prefix + path), status === 'Consent required', prefix + path);
    }
  }
  for (const path of ['/parents/quiz','/dashboard/parent','/products/a/reader','/unknown','/checkout/abc/lesson']) {
    assert.equal(marketingPage(path), null);
  }
  assert.equal(parentAudience('PARENT','DAUGHTER'), false);
  assert.equal(parentAudience('TEEN'), false);
  assert.equal(parentAudience('PARENT','PARENT'), true);
  assert.equal(parentAudience(), true);
});

test('no pre-consent replay, child events or raw identifiers and only one paid conversion', async t => {
  const entries = new Map();
  const trace = [];
  globalThis.window = { location: { pathname: '/checkout', search: '?phone=private' } };
  globalThis.localStorage = {
    get length() { return entries.size; }, key: i => [...entries.keys()][i],
    getItem: key => entries.get(key), setItem: (key, value) => entries.set(key, value),
    removeItem: key => entries.delete(key),
  };
  let allowed = true;
  trackMarketing('add_to_cart');
  const stop = connectMarketing(e => trace.push(e), () => allowed);
  t.after(() => { stop(); delete globalThis.localStorage; delete globalThis.window; });
  const order = { paymentStatus: 'COMPLETED', amount: 299, currency: 'INR',
    razorpayOrderId: 'order_1234', email: 'private', name: 'private' };
  for (const change of [{ paymentStatus: 'PENDING' }, { razorpayOrderId: 'demo_mock_123' },
    { amount: -1 }, { currency: 'private' }]) await trackPaidOrder({ ...order, ...change });
  assert.equal(trace.length, 0);
  await Promise.all([trackPaidOrder(order), trackPaidOrder(order)]);
  window.location.pathname = '/purchase-success';
  await trackPaidOrder(order);
  assert.equal(trace.length, 1);
  assert.equal(trace[0].ecommerce.value, 299);
  assert.match(trace[0].ecommerce.transaction_id, /^[a-f0-9]{64}$/);
  assert.doesNotMatch(JSON.stringify(trace), /private|order_1234/);
  window.location.pathname = '/dashboard/journal';
  trackMarketing('add_to_cart');
  await trackPaidOrder({ ...order, razorpayOrderId: 'order_5678' });
  window.location.pathname = '/';
  allowed = false;
  trackMarketing('page_view');
  assert.equal(trace.length, 1);
  clearConversionMarkers(true);
  assert.equal(entries.size, 0);
});
