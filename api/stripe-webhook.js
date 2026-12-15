// Stripe calls this after every successful payment. It records the purchase in
// Supabase and emails the buyer their login. This is what "delivers" the product.
import { stripe, supabaseAdmin, siteUrl, json } from './_lib/clients.js';
import { PRODUCTS } from './_lib/products.js';

export default {
  async fetch(request) {
    if (request.method !== 'POST') return json({ error: 'Use POST' }, 405);

    const body = await request.text();
    let event;
    try {
      event = stripe.webhooks.constructEvent(
        body,
        request.headers.get('stripe-signature'),
        process.env.STRIPE_WEBHOOK_SECRET
      );
    } catch (err) {
      console.error('Bad webhook signature', err.message);
      return json({ error: 'Bad signature' }, 400);
    }

    try {
      const obj = event.data.object;
      if (
        (event.type === 'checkout.session.completed' && obj.payment_status === 'paid') ||
        event.type === 'checkout.session.async_payment_succeeded'
      ) {
        await grant(request, {
          email: obj.customer_details?.email,
          name: obj.metadata?.buyer_name || obj.customer_details?.name,
          products: (obj.metadata?.products || '').split(','),
          stripeId: obj.id,
        });
      } else if (event.type === 'payment_intent.succeeded' && obj.metadata?.kind === 'one-click') {
        await grant(request, {
          email: obj.metadata.email,
          products: [obj.metadata.products],
          stripeId: obj.id,
        });
      }
      return json({ received: true });
    } catch (err) {
      console.error('Webhook handling failed', err);
      return json({ error: 'Failed, Stripe will retry' }, 500); // Stripe retries automatically
    }
  },
};

async function grant(request, { email, name, products, stripeId }) {
  email = (email || '').trim().toLowerCase();
  products = products.filter(Boolean);
  if (!email || !products.length) throw new Error(`Missing email or products for ${stripeId}`);

  const db = supabaseAdmin();
  const { error } = await db.from('purchases').upsert(
    products.map((product) => ({ email, product, stripe_id: stripeId, amount_cents: PRODUCTS[product]?.price ?? null })),
    { onConflict: 'email,product', ignoreDuplicates: true }
  );
  if (error) throw error;

  // New buyer? Supabase emails them an invite link to set up their login.
  // Returning buyers already have a login, so Supabase says "already registered" and we move on.
  const { error: inviteError } = await db.auth.admin.inviteUserByEmail(email, {
    redirectTo: `${siteUrl(request)}/members`,
    data: name ? { full_name: name } : undefined,
  });
  if (inviteError && !/already|registered|exists/i.test(inviteError.message)) {
    console.error('Invite failed', inviteError.message);
  }
}
