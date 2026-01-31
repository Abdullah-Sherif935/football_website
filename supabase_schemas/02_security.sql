-- REVOKE all existing policies to start fresh/strict
DROP POLICY IF EXISTS "Public profiles are viewable by everyone." ON profiles;
DROP POLICY IF EXISTS "Users can insert their own profile." ON profiles;
DROP POLICY IF EXISTS "Users can update own profile." ON profiles;
DROP POLICY IF EXISTS "Slots are viewable by everyone." ON slots;
DROP POLICY IF EXISTS "Admins can insert/update slots." ON slots;
DROP POLICY IF EXISTS "Bookings are viewable by everyone." ON bookings;
DROP POLICY IF EXISTS "Authenticated users can create bookings." ON bookings;
DROP POLICY IF EXISTS "Users can update their own bookings." ON bookings;

-- 1. PROFILES SECURITY
CREATE POLICY "Public profiles are viewable by everyone" 
ON profiles FOR SELECT USING (true); -- Needed so users can see Opponent Names

CREATE POLICY "Users can insert their own profile" 
ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile" 
ON profiles FOR UPDATE USING (auth.uid() = id);

-- 2. SLOTS SECURITY (The Map)
-- Everyone can SEE slots (to know what's green/red)
CREATE POLICY "Slots are viewable by everyone" 
ON slots FOR SELECT USING (true);

-- Only ADMIN can MANAGE slots (Create/Edit blocking)
CREATE POLICY "Admins can manage slots" 
ON slots FOR ALL USING (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);

-- USERS can transition slot status from 'available' to others
-- Also allow transitioning from 'pending_approval' to 'pending_approval' (multi-booking)
CREATE POLICY "Users can transition available/pending slots"
ON slots FOR UPDATE USING (status IN ('available', 'pending_approval'))
WITH CHECK (status IN ('booked', 'lobby', 'awaiting_opponent', 'pending_approval'));


-- 3. BOOKINGS SECURITY (High Privacy)
-- Admin: GOD MODE (See all, Edit all)
CREATE POLICY "Admins can do everything on bookings" 
ON bookings FOR ALL USING (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);

-- User: Can SEE only their OWN bookings
CREATE POLICY "Users can see own bookings" 
ON bookings FOR SELECT USING (
  auth.uid() = user_id
);

-- User: Can CREATE a booking
CREATE POLICY "Users can create bookings" 
ON bookings FOR INSERT WITH CHECK (
  auth.role() = 'authenticated'
);

-- User: Can UPDATE own booking (e.g. cancel if pending)
CREATE POLICY "Users can update own bookings" 
ON bookings FOR UPDATE USING (
  auth.uid() = user_id
);

-- 4. PARTICIPANTS SECURITY
ALTER TABLE participants ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Participants are viewable by everyone"
ON participants FOR SELECT USING (true);

CREATE POLICY "Users can join lobbies"
ON participants FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can manage own participation"
ON participants FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all participants"
ON participants FOR ALL USING (
  exists (select 1 from profiles where id = auth.uid() and role = 'admin')
);

-- 5. REALTIME SETUP
-- Ensure existing publications enable realtime for slots
alter publication supabase_realtime add table slots;
alter publication supabase_realtime add table participants;
