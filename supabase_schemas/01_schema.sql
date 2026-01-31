-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- PROFILES
create table profiles (
  id uuid references auth.users on delete cascade not null primary key,
  email text,
  full_name text,
  phone text,
  role text default 'user' check (role in ('admin', 'user')),
  reputation_score int default 100,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- SLOTS
create table slots (
  id uuid default uuid_generate_v4() primary key,
  start_time timestamp with time zone not null,
  end_time timestamp with time zone not null,
  status text check (status in ('available', 'lobby', 'awaiting_opponent', 'booked', 'pending_approval')) default 'available',
  type text check (type in ('individual', 'team_vs_team', 'full', null)),
  price decimal(10, 2) default 0.0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- BOOKINGS
create table bookings (
  id uuid default uuid_generate_v4() primary key,
  slot_id uuid references slots(id) on delete cascade not null,
  user_id uuid references profiles(id) on delete set null, -- The captain or booker
  team_name text,
  is_recurring boolean default false,
  status text check (status in ('confirmed', 'pending', 'cancelled', 'pending_approval', 'rejected')) default 'pending',
  type text check (type in ('full', 'lobby', 'individual', null)),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- PARTICIPANTS (For Lobbies and Teams)
create table participants (
  id uuid default uuid_generate_v4() primary key,
  slot_id uuid references slots(id) on delete cascade not null,
  user_id uuid references profiles(id) on delete cascade not null,
  position text check (position in ('GK', 'DEF', 'MID', 'FWD', 'CAPTAIN', null)),
  team_side text check (team_side in ('A', 'B', null)), -- For Team A vs Team B
  status text check (status in ('joined', 'left', 'kicked')) default 'joined',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- ROW LEVEL SECURITY (RLS)
alter table profiles enable row level security;
alter table slots enable row level security;
alter table bookings enable row level security;
alter table participants enable row level security;

-- Policies for Profiles
create policy "Public profiles are viewable by everyone." on profiles
  for select using (true);

create policy "Users can insert their own profile." on profiles
  for insert with check (auth.uid() = id);

create policy "Users can update own profile." on profiles
  for update using (auth.uid() = id);

-- Policies for Slots
create policy "Slots are viewable by everyone." on slots
  for select using (true);

create policy "Admins can insert/update slots." on slots
  for all using (
    exists ( select 1 from profiles where id = auth.uid() and role = 'admin' )
  );

-- Policies for Bookings
create policy "Bookings are viewable by everyone." on bookings
  for select using (true); -- Details might need restriction, but for now open.

create policy "Authenticated users can create bookings." on bookings
  for insert with check (auth.role() = 'authenticated');

create policy "Users can update their own bookings." on bookings
  for update using (auth.uid() = user_id);

-- Policies for Participants
create policy "Participants are viewable by everyone." on participants
  for select using (true);

create policy "Authenticated users can join." on participants
  for insert with check (auth.role() = 'authenticated');

create policy "Users can update their own participation." on participants
  for update using (auth.uid() = user_id);
