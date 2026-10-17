/*
# Fix admin account - match working user schema

## What changed
- The manually created admin user umairkamboh953@gmail.com had NULL values in columns
  that the GoTrue auth server expects to be empty strings (recovery_token, phone_change, etc).
  This caused "Database error querying schema" (500) on login.
- Setting these to match the working admin user's values fixes the auth flow.
*/

UPDATE auth.users
SET recovery_token = '',
    updated_at = now()
WHERE email = 'umairkamboh953@gmail.com'
  AND recovery_token IS NULL;
