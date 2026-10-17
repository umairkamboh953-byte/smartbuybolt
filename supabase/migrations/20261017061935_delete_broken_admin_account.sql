/*
# Delete and recreate admin account properly

## What changed
- The manually inserted admin user caused "Database error querying schema" because
  direct INSERT into auth.users bypasses GoTrue's internal initialization.
- This migration deletes the broken user so we can recreate it properly via the
  Supabase Auth admin API (edge function).
*/

DELETE FROM auth.users WHERE email = 'umairkamboh953@gmail.com';
