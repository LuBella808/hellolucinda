import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';

// Keys come from Vercel > Project > Settings > Environment Variables (never paste them in code).
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// The secret key can do anything in your database, so it is only ever used here, on the server.
export const supabaseAdmin = () =>
  createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

export const siteUrl = (request) =>
  (process.env.SITE_URL || new URL(request.url).origin).replace(/\/$/, '');

export const json = (data, status = 200) => Response.json(data, { status });
