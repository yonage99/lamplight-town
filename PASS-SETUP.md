# Turning on premium

The free rewards work with no setup. Premium needs a database, a payment account and a host. Start in Stripe's test mode.

1. **Supabase.** Create a project just for this game. Then, in this folder:
   `supabase link --project-ref <ref>`, `supabase db push`, `supabase functions deploy`.
2. **Sign-in emails.** Under Authentication, set the Site URL to the game's address and add it to the redirect URLs.
   Paste `supabase/templates/code.html` into both the "Magic Link" and "Confirm signup" templates.
   Connect an email sender (such as Resend): Supabase's built-in one is only for testing.
3. **Stripe.** Create a product, "Lantern Pass: Winter Lights", with a **one-time** price.
   Add a webhook to `https://<ref>.supabase.co/functions/v1/stripe-webhook` for these events:
   `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `charge.refunded`, `charge.dispute.created`.
4. **Secrets.** In Supabase, under Edge Functions, add `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`,
   `STRIPE_PASS_PRICE` (the `price_...` id) and `SITE_URL`. Never put these in this repository.
5. **The game.** Fill in `pass-config.js` with the project address, the publishable key and the price.
6. **Try it.** Buy a pass with Stripe's test card, check that premium turns on, refund it, and check that it turns off.
   Then switch to live keys.

## A new season

Add it to `SEASONS` in `pass.js` and to `SEASON_ENDS` in `supabase/functions/_shared/pass.js`, change the rewards,
make a new Stripe price, and deploy the functions again. New looks go at the **end** of their lists: saves remember them by number.

## Good to know

The game runs in the player's browser, so a determined person can unlock looks on their own device without paying.
The purchase record itself is safe, and only cosmetics are at stake.

Tests: `node --test tests/*.test.mjs`
