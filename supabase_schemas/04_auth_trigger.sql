
-- 04_auth_trigger.sql
-- AUTOMATIC PROFILE CREATION TRIGGER
-- This ensures that whenever a user signs up via Supabase Auth,
-- a corresponding row is automatically created in the public.profiles table.

-- 1. Create the function that runs on every new user sign-up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, phone, role)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'phone',
    'user' -- Default role is always 'user'
  );
  return new;
end;
$$ language plpgsql security definer;

-- 2. Bind the trigger to the auth.users table
-- This fires AFTER a new row is inserted into auth.users
drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 3. (Optional) GRANT PERMISSIONS
-- Ensure the trigger function has access to the public schema
grant usage on schema public to postgres, anon, authenticated, service_role;
grant all on all tables in schema public to postgres, anon, authenticated, service_role;
grant all on all sequences in schema public to postgres, anon, authenticated, service_role;
grant all on all routines in schema public to postgres, anon, authenticated, service_role;
