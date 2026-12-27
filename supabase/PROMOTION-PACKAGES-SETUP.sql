-- Run this in Supabase SQL Editor after the schema migrations.
-- Replace the example names, descriptions, deliverables and prices with the
-- exact packages agreed by the TKA team. price_cents is in cents (R150 = 15000).
-- These are templates only; no prices or deliverables are invented here.

-- Example package template (edit before running):
-- insert into public.promotion_packages
--   (name, description, price_cents, currency, features, active)
-- values
--   ('PACKAGE NAME', 'PACKAGE DESCRIPTION', 0, 'ZAR',
--    '["DELIVERABLE ONE", "DELIVERABLE TWO"]'::jsonb, false);

-- To publish an existing package after reviewing its details:
-- update public.promotion_packages set active = true where id = 'PACKAGE-UUID';

-- To make a package unavailable without deleting its history:
-- update public.promotion_packages set active = false where id = 'PACKAGE-UUID';
