-- ✦ Run this once in Supabase: SQL Editor > New query > paste > Run ✦

-- 1. A table that remembers who bought what.
create table if not exists public.purchases (
  id bigint generated always as identity primary key,
  email text not null,
  product text not null,          -- matches the keys in api/_lib/products.js (bme, icon-kit, wme-archetype, wme)
  stripe_id text,                 -- the Stripe checkout or payment id, so you can look it up in Stripe
  amount_cents integer,
  created_at timestamptz not null default now(),
  unique (email, product)
);

-- 2. Row Level Security: lock the table, then open only what is needed.
alter table public.purchases enable row level security;

-- A logged-in buyer can see their own purchases, and nothing else.
drop policy if exists "Buyers see their own purchases" on public.purchases;
create policy "Buyers see their own purchases"
  on public.purchases for select
  to authenticated
  using (email = lower(auth.jwt() ->> 'email'));

-- 3. A private bucket for your product files (zips, PDFs).
--    Put each product's files in a folder named after its key, e.g. products/bme/Branding-Made-Easy.zip
insert into storage.buckets (id, name, public)
values ('products', 'products', false)
on conflict (id) do nothing;

-- A logged-in buyer can download files only from folders for products they bought.
drop policy if exists "Buyers download what they bought" on storage.objects;
create policy "Buyers download what they bought"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'products'
    and exists (
      select 1 from public.purchases p
      where p.email = lower(auth.jwt() ->> 'email')
        and p.product = (storage.foldername(name))[1]
    )
  );
