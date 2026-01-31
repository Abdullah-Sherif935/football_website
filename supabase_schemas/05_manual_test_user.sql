
-- 05_manual_test_user.sql
-- BYPASS RATE LIMITS: Create a test user directly in the database

-- 1. Insert into auth.users (The core Supabase User table)
-- We use a known UUID and a hashed password for 'password123'
INSERT INTO auth.users (
    instance_id,
    id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    recovery_sent_at,
    last_sign_in_at,
    raw_app_meta_data,
    raw_user_meta_data,
    created_at,
    updated_at,
    confirmation_token,
    email_change,
    email_change_token_new,
    recovery_token
) VALUES (
    '00000000-0000-0000-0000-000000000000', -- Default instance_id
    '00000000-0000-0000-0000-000000000001', -- Fixed Test UUID
    'authenticated',
    'authenticated',
    'bypass@test.com',
    crypt('password123', gen_salt('bf')), -- Hash for 'password123'
    now(),
    now(),
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"Bypass Tester"}',
    now(),
    now(),
    '',
    '',
    '',
    ''
) ON CONFLICT (id) DO NOTHING;

-- 2. Insert into public.profiles (Your custom profile table)
-- Note: If you ran the 04_auth_trigger.sql, this might happen automatically,
-- but doing it explicitly ensures it exists.
INSERT INTO public.profiles (id, email, full_name, role, reputation_score)
VALUES (
    '00000000-0000-0000-0000-000000000001',
    'bypass@test.com',
    'Bypass Tester',
    'user',
    100
) ON CONFLICT (id) DO NOTHING;
