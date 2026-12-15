// Public settings the browser needs (safe to share: the publishable key only works
// within the rules you set in Supabase, called Row Level Security).
import { PRODUCTS } from './_lib/products.js';

export default {
  fetch() {
    const products = Object.fromEntries(
      Object.entries(PRODUCTS).map(([k, p]) => [k, { name: p.name }])
    );
    return Response.json({
      supabaseUrl: process.env.SUPABASE_URL,
      supabaseKey: process.env.SUPABASE_PUBLISHABLE_KEY,
      products,
    });
  },
};
