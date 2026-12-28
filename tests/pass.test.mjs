import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { createRequire } from 'node:module';
import { checkout, webhook, signed, SEASON_ENDS } from '../supabase/functions/_shared/pass.js';
import vm from 'node:vm';
import fs from 'node:fs';
const box = { module: { exports: {} }, URLSearchParams, fetch, console };
vm.runInNewContext(fs.readFileSync(new URL('../pass.js', import.meta.url), 'utf8'), box);
const P = box.module.exports, plain = (x) => JSON.parse(JSON.stringify(x));

test('client and server agree on seasons', () => assert.deepEqual(Object.fromEntries(P.SEASONS.map((s) => [s.id, s.end])), SEASON_ENDS));
test('every reward exists, and none is given twice', () => {
  const all = [...Object.values(P.FREE_ROW), ...Object.values(P.PREMIUM_ROW)].filter((x) => x[0] !== '+');
  assert.equal(new Set(all).size, all.length);
  const size = { h: 8 + P.PASS_HAT.length, s: 6 + P.PASS_SCARF.length, c: P.COAT.length, l: P.LIGHT.length };
  const first = { h: 8, s: 6, c: 1, l: 1 };
  for (const x of all) assert.ok(+x.slice(1) >= first[x[0]] && +x.slice(1) < size[x[0]], x);
  assert.equal(all.length, 5 + 3 + 5 + 4);
});
test('tiers', () => { assert.equal(P.passTier(399), 0); assert.equal(P.passTier(400), 1); assert.equal(P.passTier(1e9), 30); });
test('season dates', () => { assert.equal(P.seasonOn('2026-12-28').id, 's01'); assert.equal(P.seasonOn('2027-03-01'), null); });
test('free claim, then premium later is retroactive, never twice', () => {
  const S = { bp: { id: 's01', x: 2000, c: [] }, own: [], bs: 0 };
  assert.deepEqual(plain(P.passClaim(S, false)).map((g) => g[2]), ['+100', 'h8']);
  assert.equal(P.passClaim(S, false).length, 0);
  assert.deepEqual(plain(P.passClaim(S, true)).map((g) => g[2]), ['c1', '+100', 's6', '+100', 'l1']);
  assert.equal(P.passClaim(S, true).length, 0);
  assert.equal(S.bs, 300); assert.deepEqual(S.own, ['h8', 'c1', 's6', 'l1']);
});
test('new season hands over what was left', () => {
  const S = { bp: { id: 's01', x: 1600, c: [] }, own: [], bs: 0 };
  assert.equal(P.passRoll(S, { id: 's02' }, ['s01']), true);
  assert.ok(S.own.includes('c1') && S.own.includes('h8')); assert.deepEqual(plain(S.bp), { id: 's02', x: 0, c: [] });
});
test('two devices join', () => {
  assert.deepEqual(plain(P.passJoin({ id: 's01', x: 5, c: ['f2'] }, { id: 's01', x: 9, c: ['p1'] })), { id: 's01', x: 9, c: ['f2', 'p1'] });
  assert.equal(P.passJoin({ id: 's02', x: 1, c: [] }, { id: 's01', x: 9, c: [] }).id, 's02');
});

const env = { SITE_URL: 'https://play.test/', SUPABASE_URL: 'https://db.test', SUPABASE_SERVICE_ROLE_KEY: 'svc', STRIPE_SECRET_KEY: 'sk', STRIPE_PASS_PRICE: 'price_1', STRIPE_WEBHOOK_SECRET: 'wh' };
const T = Date.parse('2027-01-05');
function fake({ user = true, rows = [], dbOk = true } = {}) {
  const calls = [];
  const f = async (url, init = {}) => {
    calls.push({ url, ...init });
    if (url.endsWith('/auth/v1/user')) return Response.json(user ? { id: 'u1', email: 'a@b.test' } : {}, { status: user ? 200 : 401 });
    if (url.includes('stripe.com')) return Response.json({ url: 'https://checkout.test/x' });
    return Response.json(rows, { status: dbOk ? 200 : 500 });
  };
  f.calls = calls; return f;
}
const buy = (season) => new Request('https://f.test', { method: 'POST', headers: { Authorization: 'Bearer t' }, body: JSON.stringify({ season }) });
test('checkout', async () => {
  let f = fake(); const r = await checkout(buy('s01'), env, f, T);
  assert.equal(r.status, 200); assert.equal((await r.json()).url, 'https://checkout.test/x');
  const b = new URLSearchParams(f.calls.at(-1).body);
  assert.equal(b.get('client_reference_id'), 'u1'); assert.equal(b.get('metadata[season]'), 's01'); assert.equal(b.get('success_url'), 'https://play.test/?pass=thanks');
  assert.equal((await checkout(buy('s01'), env, fake({ user: false }), T)).status, 401);
  assert.equal((await checkout(buy('s01'), env, fake({ rows: [{ season: 's01' }] }), T)).status, 409);
  assert.equal((await checkout(buy('constructor'), env, fake(), T)).status, 400);
  assert.equal((await checkout(buy('s01'), env, fake(), Date.parse('2027-03-02'))).status, 400);
});
const event = (type, object, { secret = 'wh', at = T } = {}) => {
  const body = JSON.stringify({ type, data: { object } }), t = Math.floor(at / 1000);
  return new Request('https://f.test', { method: 'POST', body, headers: { 'Stripe-Signature': `t=${t},v1=${createHmac('sha256', secret).update(`${t}.${body}`).digest('hex')}` } });
};
const paid = { mode: 'payment', payment_status: 'paid', client_reference_id: 'u1', payment_intent: 'pi_1', metadata: { season: 's01' } };
test('webhook', async () => {
  let f = fake(); assert.equal((await webhook(event('checkout.session.completed', paid), env, f, T)).status, 200);
  assert.deepEqual(JSON.parse(f.calls[0].body), { payment_intent: 'pi_1', user_id: 'u1', season: 's01' });
  assert.match(f.calls[0].headers.Prefer, /ignore-duplicates/);
  for (const bad of [{ secret: 'no' }, { at: T - 6e5 }]) { f = fake(); assert.equal((await webhook(event('checkout.session.completed', paid, bad), env, f, T)).status, 400); assert.equal(f.calls.length, 0); }
  f = fake(); await webhook(event('checkout.session.completed', { ...paid, payment_status: 'unpaid' }), env, f, T); assert.equal(f.calls.length, 0);
  f = fake(); await webhook(event('charge.refunded', { refunded: true, payment_intent: 'pi_1' }), env, f, T); assert.equal(f.calls[0].method, 'PATCH');
  f = fake(); await webhook(event('charge.refunded', { refunded: false, payment_intent: 'pi_1' }), env, f, T); assert.equal(f.calls.length, 0);
  assert.equal((await webhook(event('checkout.session.completed', paid), env, fake({ dbOk: false }), T)).status, 500);
  assert.equal(await signed('x', 't=abc,v1=00', 'wh', T), false);
});
