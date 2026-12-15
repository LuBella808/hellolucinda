// ✦ YOUR FUNNEL PRODUCTS ✦
// This is the one place to change names and prices. Prices are in cents (6700 = $67.00).
// The "key" (bme, icon-kit, ...) is also the folder name for that product's files
// in your Supabase Storage bucket called "products".
export const PRODUCTS = {
  'bme': {
    name: 'Branding Made Easy with Claude',
    price: 6700,
    role: 'front',
  },
  'icon-kit': {
    name: 'Icon Photoshoot Kit',
    price: 2700,
    role: 'bump',
  },
  'wme-archetype': {
    name: 'Websites Made Easy, Styled to Your Archetype',
    price: 14700,
    role: 'upsell',
  },
  'wme': {
    name: 'Websites Made Easy',
    price: 9700,
    role: 'downsell',
  },
};

// One-click offers are only allowed for this long after the first checkout (in minutes).
export const ONE_CLICK_WINDOW_MINUTES = 60;

export function lineItem(key) {
  const p = PRODUCTS[key];
  return {
    quantity: 1,
    price_data: {
      currency: 'usd',
      unit_amount: p.price,
      product_data: { name: p.name, metadata: { product_key: key } },
    },
  };
}
