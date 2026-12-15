// Steps 2 and 3: the upsell and downsell "YES" buttons post here.
// We charge the card the buyer just used, so they never type it again.
import { stripe, siteUrl, json } from './_lib/clients.js';
import { PRODUCTS, ONE_CLICK_WINDOW_MINUTES, lineItem } from './_lib/products.js';

const ONE_CLICK_OFFERS = ['wme-archetype', 'wme'];

export default {
  async fetch(request) {
    if (request.method !== 'POST') return json({ error: 'Use POST' }, 405);
    const { session_id, offer } = await request.json().catch(() => ({}));
    if (!session_id || !ONE_CLICK_OFFERS.includes(offer)) return json({ error: 'Missing order details.' }, 400);
    const site = siteUrl(request);

    let session;
    try {
      session = await stripe.checkout.sessions.retrieve(session_id, { expand: ['payment_intent'] });
    } catch {
      return json({ error: 'We could not find your order.' }, 404);
    }

    const ageMinutes = (Date.now() / 1000 - session.created) / 60;
    if (session.payment_status !== 'paid' || ageMinutes > ONE_CLICK_WINDOW_MINUTES) {
      return json({ error: 'This special offer has expired.' }, 410);
    }

    const email = session.customer_details?.email;
    const customer = session.customer;
    const paymentMethod = session.payment_intent?.payment_method;
    const product = PRODUCTS[offer];

    try {
      if (!customer || !paymentMethod) throw Object.assign(new Error('no saved card'), { code: 'no_saved_card' });
      const pi = await stripe.paymentIntents.create(
        {
          amount: product.price,
          currency: 'usd',
          customer,
          payment_method: paymentMethod,
          off_session: true,
          confirm: true,
          description: product.name,
          receipt_email: email,
          metadata: { kind: 'one-click', products: offer, email, from_session: session.id },
        },
        // If the button is clicked twice, Stripe still only charges once.
        { idempotencyKey: `oneclick-${session.id}-${offer}` }
      );
      if (pi.status === 'succeeded') return json({ ok: true });
      throw Object.assign(new Error(`status ${pi.status}`), { code: 'not_succeeded' });
    } catch (err) {
      // The bank wants the buyer to confirm (or the card was declined), so we send them
      // to a Stripe checkout page for just this offer instead.
      console.warn('one-click fell back to checkout:', err.code || err.message);
      const fallback = await stripe.checkout.sessions.create({
        mode: 'payment',
        line_items: [lineItem(offer)],
        ...(customer ? { customer } : { customer_email: email }),
        metadata: { products: offer, from_session: session.id },
        payment_intent_data: { metadata: { products: offer, from_session: session.id } },
        success_url: `${site}/bme-welcome?session_id=${session.id}`,
        cancel_url: `${site}/${offer === 'wme' ? 'bme-downsell' : 'bme-upsell'}?session_id=${session.id}`,
      });
      return json({ url: fallback.url });
    }
  },
};
