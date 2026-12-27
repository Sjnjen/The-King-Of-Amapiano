# THE KING OF AMAPIANO — TKA Platform

A Next.js 14 + TypeScript platform for Amapiano discovery, artist promotion, accounts and administration. The interface has been redesigned around the supplied TKA crown/monogram and a monochrome fashion-editorial direction. It includes the existing music player, demo loops, YouTube IFrame playback, dynamic colour engine, Supabase accounts, artist submission workflow, Paystack server-side payment routes, dashboard and admin review.

## Project structure

- `src/app` — Discover homepage, sign-in, promotion form, dashboard, admin and API routes.
- `src/components` — Brand navigation, player, visual stage and shared shell.
- `src/lib` — Supabase clients, session helper, playback engine, palette and Paystack utilities.
- `public/brand/tka-crown.webp` — supplied TKA logo.
- `public/images` — supplied visual-reference portraits used in the first design pass. Replace with properly licensed artist/editorial photography before public commercial use.
- `supabase/migrations` — database schema, RLS and payment functions.

## Deploy this project to the existing Render service

1. Download and unzip this project. Open the folder named `tka` (the folder containing `package.json`).
2. In the GitHub repository already connected to Render, replace the repository files with **everything inside this `tka` folder**. Upload folders too. Do not create a new repository and do not upload the outer ZIP file itself.
3. Commit the changes. Render should deploy automatically.
4. In Render → your Web Service → Settings, confirm:
   - Build command: `npm ci && npm run build`
   - Start command: `npm start`
   - Root directory: blank if `package.json` is at repository root. If you keep the project inside a subfolder, set Root Directory to `tka` instead.
5. Add the environment variables below in Render → Environment. Save changes to trigger a redeploy.

## Required Render environment variables

- `NEXT_PUBLIC_SUPABASE_URL` — Supabase project URL.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase anon/public key. The newer `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` name is also supported.
- `SUPABASE_SERVICE_ROLE_KEY` — Supabase service-role key. Server only; never expose it in browser code.
- `PAYSTACK_SECRET_KEY` — use `sk_test_...` while testing.
- `NEXT_PUBLIC_SITE_URL` — exact Render URL, e.g. `https://your-service.onrender.com`, with no trailing slash.

Do not upload `.env.local` or paste secret keys into GitHub. `.env.example` is a template, not a place for real credentials.

## Supabase setup

1. In Supabase → SQL Editor, run `supabase/migrations/0001_schema.sql` first, then `supabase/migrations/0002_rls_and_payments.sql`. If you already ran both migrations for this same Supabase project, do not run them again.
2. In Supabase → Authentication → URL Configuration, set Site URL to your exact Render URL. Add the same URL to Redirect URLs.
3. Register an account on the deployed site and verify the email.
4. To grant the first owner account, run this in Supabase SQL Editor, replacing the email:

```sql
update public.profiles
set role = 'owner'
where id = (select id from auth.users where email = 'YOUR-EMAIL@example.com');
```

5. Sign out and sign in again, then visit `/admin`.

## Promotion packages

The platform reads active packages from `public.promotion_packages`. The prices and deliverables were not hard-coded because the final package names, prices and inclusions must match the TKA team's decision. Use `supabase/PROMOTION-PACKAGES-SETUP.sql` as a template. Prices are stored in cents: R150 is `15000`. Set `active = true` only when a package is ready to sell. The Promote page displays the published packages and uses the database price for Paystack initialization; the browser cannot set the payment amount.

## Paystack test setup

1. Keep `PAYSTACK_SECRET_KEY` on a test key (`sk_test_...`).
2. In Paystack test settings, set the webhook URL to `https://YOUR-RENDER-URL/api/paystack/webhook`.
3. Confirm `NEXT_PUBLIC_SITE_URL` matches the same Render URL.
4. Run a test submission and use Paystack's official test payment details. Do not switch to live keys until the complete payment and webhook flow has been verified.

## Render build commands

```bash
npm ci
npm run typecheck
npm run build
npm start
```

The ZIP was prepared from the supplied source project. This execution environment could not complete an npm dependency installation, so a fresh production build could not be independently run here. Render will install the lockfile dependencies during deployment; if it reports a new error, send the final 20 lines of the build log before changing more files.

## Important production notes

- The supplied portrait files are visual references, not proof of commercial image rights. Replace them with approved/licensed artist and event photographs before a public launch.
- YouTube content uses the official embedded player; the site does not download or extract YouTube audio.
- Paystack success is verified server-side; a return redirect alone does not mark an order as paid.
- Run the SQL migrations against the intended Supabase project before enabling real submissions or payments.
- Test sign-up, email verification, sign-in, password reset, uploads, admin permissions and test-mode payments on the live Render URL.
