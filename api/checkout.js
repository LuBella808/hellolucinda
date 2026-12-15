// Step 1 of the funnel: the order form posts here, and we send the buyer to Stripe's
// secure checkout page. Their card is saved so the upsell can be one click.
import { stripe, siteUrl, json } from './_lib/clients.js';
import { lineItem } from './_lib/products.js';

export default {
  async fetch(request) {
    if (request.method !== 'POST') return json({ error: 'Use POST' }, 405);
    const { email = '', name = '', bump = false } = await request.json().catch(() => ({}));
    const site = siteUrl(request);

    const products = ['bme', ...(bump ? ['icon-kit'] : [])];

    try {
      const session = await stripe.checkout.sessions.create({
        mode: 'payment',
        line_items: products.map(lineItem),
        customer_email: email.trim() || undefined,
        customer_creation: 'always',
        payment_intent_data: {
          // Saves the card on the customer so the upsell and downsell are one click.
          setup_future_usage: 'off_session',
          metadata: { products: products.join(','), buyer_name: name.slice(0, 100) },
        },
        metadata: { products: products.join(','), buyer_name: name.slice(0, 100) },
        custom_text: {
          submit: { message: 'Digital product with instant access. All sales are final.' },
        },
        success_url: `${site}/bme-upsell?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${site}/bme-order`,
      });
      return json({ url: session.url });
    } catch (err) {
      console.error('checkout error', err);
      return json({ error: 'We could not start checkout. Please try again.' }, 500);
    }
  },
};
