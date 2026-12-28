// Server side of the Lantern Pass. Plain JavaScript with no imports, so Deno runs it and Node can test it.

// Must match SEASONS in /pass.js
export const SEASON_ENDS = { s01: '2027-03-01' };

const json = (body, status = 200, headers = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...headers } });

const db = (env, http, path, init = {}) =>
  http(env.SUPABASE_URL + path, {
    ...init,
    headers: {
      apikey: env.SUPABASE_SERVICE_ROLE_KEY,
      Authorization: 'Bearer ' + env.SUPABASE_SERVICE_ROLE_KEY,
      'Content-Type': 'application/json',
      ...init.headers,
    },
  });

/** Starts a Stripe Checkout for the signed-in player. */
export async function checkout(req, env, http = fetch, now = Date.now()) {
  const site = env.SITE_URL.replace(/\/$/, '');
  const cors = {
    'Access-Control-Allow-Origin': new URL(site).origin,
    'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
    Vary: 'Origin',
  };
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (req.method !== 'POST') return json({ error: 'method' }, 405, cors);

  const who = await http(env.SUPABASE_URL + '/auth/v1/user', {
    headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: req.headers.get('Authorization') || '' },
  });
  if (!who.ok) return json({ error: 'sign in first' }, 401, cors);
  const user = await who.json();

  const { season } = await req.json().catch(() => ({}));
  const end = Object.hasOwn(SEASON_ENDS, season) ? SEASON_ENDS[season] : null;
  if (!end || now >= Date.parse(end)) return json({ error: 'season not on sale' }, 400, cors);

  const had = await db(env, http, `/rest/v1/pass_purchases?select=season&revoked=is.false&season=eq.${season}&user_id=eq.${user.id}`);
  if (!had.ok) return json({ error: 'try again' }, 502, cors);
  if ((await had.json()).length) return json({ error: 'already owned' }, 409, cors);

  const form = new URLSearchParams({
    mode: 'payment',
    'line_items[0][price]': env.STRIPE_PASS_PRICE,
    'line_items[0][quantity]': '1',
    client_reference_id: user.id,
    'metadata[season]': season,
    success_url: site + '/?pass=thanks',
    cancel_url: site + '/?pass=back',
  });
  if (user.email) form.set('customer_email', user.email);
  const made = await http('https://api.stripe.com/v1/checkout/sessions', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + env.STRIPE_SECRET_KEY, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form.toString(),
  });
  const session = await made.json();
  if (!made.ok) {
    console.error('stripe checkout', session.error?.message);
    return json({ error: 'checkout failed' }, 502, cors);
  }
  return json({ url: session.url }, 200, cors);
}

/** Checks Stripe's signature over the exact bytes it sent, no more than five minutes old. */
export async function signed(body, header, secret, now = Date.now()) {
  const parts = (header || '').split(',').map((p) => p.split('='));
  const t = parts.find(([k]) => k === 't')?.[1];
  if (!t || !(Math.abs(now / 1000 - Number(t)) <= 300)) return false;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
  for (const [k, v] of parts) {
    if (k !== 'v1' || !/^[0-9a-f]{64}$/.test(v || '')) continue;
    const sig = Uint8Array.from(v.match(/../g), (h) => parseInt(h, 16));
    if (await crypto.subtle.verify('HMAC', key, sig, enc.encode(`${t}.${body}`))) return true;
  }
  return false;
}

/** Records payments, and takes the pass back after a full refund or a dispute. */
export async function webhook(req, env, http = fetch, now = Date.now()) {
  const body = await req.text();
  if (!(await signed(body, req.headers.get('Stripe-Signature'), env.STRIPE_WEBHOOK_SECRET, now))) {
    return json({ error: 'bad signature' }, 400);
  }
  const { type, data } = JSON.parse(body);
  const o = data.object;
  let r = null;

  if (type === 'checkout.session.completed' || type === 'checkout.session.async_payment_succeeded') {
    const ours = o.mode === 'payment' && o.payment_status === 'paid' && o.client_reference_id && Object.hasOwn(SEASON_ENDS, o.metadata?.season);
    // A repeat of the same event must not undo a refund, so an existing row is left as it is.
    if (ours && o.payment_intent) {
      r = await db(env, http, '/rest/v1/pass_purchases?on_conflict=payment_intent', {
        method: 'POST',
        headers: { Prefer: 'resolution=ignore-duplicates,return=minimal' },
        body: JSON.stringify({ payment_intent: o.payment_intent, user_id: o.client_reference_id, season: o.metadata.season }),
      });
    }
  } else if ((type === 'charge.refunded' && o.refunded) || type === 'charge.dispute.created') {
    if (o.payment_intent) {
      r = await db(env, http, `/rest/v1/pass_purchases?payment_intent=eq.${encodeURIComponent(o.payment_intent)}`, {
        method: 'PATCH',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({ revoked: true }),
      });
    }
  }
  if (r && !r.ok) {
    console.error('saving purchase', r.status, await r.text());
    return json({ error: 'not saved' }, 500); // Stripe tries again later
  }
  return json({ received: true });
}
