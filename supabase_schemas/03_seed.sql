-- 1. SEED SLOTS
DO $$
DECLARE
    curr_date DATE := NOW()::DATE;
    day_offset INT;
    hour_offset INT;
    slot_time TIMESTAMP WITH TIME ZONE;
BEGIN
    FOR day_offset IN 0..4 LOOP
        FOR hour_offset IN 16..25 LOOP
            slot_time := (curr_date + day_offset) + (hour_offset || ' hours')::INTERVAL;
            INSERT INTO slots (start_time, end_time, status, type, price)
            SELECT slot_time, slot_time + INTERVAL '1 hour', 'available', NULL, 150.00
            WHERE NOT EXISTS (SELECT 1 FROM slots WHERE start_time = slot_time);
        END LOOP;
    END LOOP;
END $$;

-- 2. CREATE ADMIN USER (This runs AFTER you sign up)
-- Since we can't create the Auth User via SQL easily without UUID,
-- We use a trigger or a direct update.
-- This command will upgrade your specific email to admin if the profile exists.
UPDATE profiles 
SET role = 'admin', reputation_score = 999
WHERE email = 'jousefahmed@gmail.com';
