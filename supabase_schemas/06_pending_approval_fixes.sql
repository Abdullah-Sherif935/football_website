-- Consolidated fixes for the Pending Approval booking flow
-- Run these commands in the Supabase SQL Editor to update your existing database

-- 1. Update BOOKINGS table
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS type text CHECK (type IN ('full', 'lobby', 'individual', null));
ALTER TABLE bookings DROP CONSTRAINT IF EXISTS bookings_status_check;
ALTER TABLE bookings ADD CONSTRAINT bookings_status_check CHECK (status IN ('confirmed', 'pending', 'cancelled', 'pending_approval', 'rejected'));

-- 2. Update SLOTS table status constraints
ALTER TABLE slots DROP CONSTRAINT IF EXISTS slots_status_check;
ALTER TABLE slots ADD CONSTRAINT slots_status_check CHECK (status IN ('available', 'lobby', 'awaiting_opponent', 'booked', 'pending_approval'));

-- 3. Update RLS policies for SLOTS to allow status transitions
DROP POLICY IF EXISTS "Users can transition available/pending slots" ON slots;
CREATE POLICY "Users can transition available/pending slots"
ON slots FOR UPDATE USING (status IN ('available', 'pending_approval'))
WITH CHECK (status IN ('booked', 'lobby', 'awaiting_opponent', 'pending_approval'));

-- 4. Promote main test user to admin status
UPDATE profiles SET role = 'admin' WHERE email = 'bypass@test.com';
