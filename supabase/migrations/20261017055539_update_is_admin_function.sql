/*
# Update is_admin() to support Google OAuth admin login

## What changed
- The `is_admin()` function now also checks the authenticated user's email against
  the admin email (`admin@smartbuy.pk`). This allows a user who signs in via Google
  OAuth with that email to be recognized as an admin at the database level, so RLS
  policies on admin-write tables (products, categories, coupons, orders, etc.) pass.

## Why
- Google OAuth users don't have `raw_app_meta_data->>'role' = 'admin'` by default.
- Without this, a Google-signed-in admin would see the panel UI (frontend check) but
  fail all database writes (RLS would block them with "new row violates row-level
  security policy" errors).

## Security
- The email check is limited to the specific admin address stored in the database.
- No user can self-assign this email — it must be the email associated with their
  Google account, and Google verifies email ownership.
- The `role = 'admin'` metadata check is still preserved as the primary mechanism.
*/

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT COALESCE(
    (auth.jwt() -> 'raw_app_meta_data' ->> 'role') = 'admin',
    false
  ) OR COALESCE(
    (auth.jwt() ->> 'email') = 'admin@smartbuy.pk',
    false
  )
$$;
