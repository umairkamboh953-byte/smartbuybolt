/*
# Create admin account for umairkamboh953@gmail.com

## What this does
- Creates a new auth user with email umairkamboh953@gmail.com and password 1234567890qwert
- Sets raw_app_meta_data role to 'admin' so the user has full admin access
- Email confirmation is set to the current timestamp so login works immediately
- Also updates the is_admin() function to recognize this email as admin
*/

-- Update is_admin() to also recognize the new admin email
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
    (auth.jwt() ->> 'email') IN ('admin@smartbuy.pk', 'umairkamboh953@gmail.com'),
    false
  )
$$;

-- Create the admin user if it doesn't already exist
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'umairkamboh953@gmail.com') THEN
    INSERT INTO auth.users (
      instance_id,
      id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      created_at,
      updated_at,
      raw_app_meta_data,
      raw_user_meta_data,
      confirmation_token,
      email_change,
      email_change_token_new,
      email_change_confirm_status
    ) VALUES (
      '00000000-0000-0000-0000-000000000000',
      gen_random_uuid(),
      'authenticated',
      'authenticated',
      'umairkamboh953@gmail.com',
      crypt('1234567890qwert', gen_salt('bf')),
      now(),
      now(),
      now(),
      '{"role": "admin"}'::jsonb,
      '{"full_name": "Umair Kamboh"}'::jsonb,
      '',
      '',
      '',
      0
    );
  END IF;
END $$;
