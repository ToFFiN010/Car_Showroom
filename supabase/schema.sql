-- ============================================================================
-- AUTOVOGUE — Premium Car Showroom PostgreSQL Schema for Supabase
-- Run this script in the Supabase Dashboard -> SQL Editor.
-- Safe to re-run (uses IF NOT EXISTS and idempotent upserts).
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. PROFILES (extends auth.users)
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  phone text default '',
  city text default 'Mumbai',
  avatar_url text default '',
  preferred_brand text default '',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

alter table public.profiles enable row level security;

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  to authenticated
  with check ((select auth.uid()) = id);

-- Trigger to keep updated_at fresh
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Trigger to auto-create profile when a new Supabase auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, phone, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''),
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'phone', ''),
    coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- ----------------------------------------------------------------------------
-- 2. VEHICLES (Showroom Inventory)
-- ----------------------------------------------------------------------------
create table if not exists public.vehicles (
  id text primary key,
  slug text unique not null,
  brand text not null,
  model text not null,
  variant text not null default '',
  year integer not null check (year >= 2015 and year <= 2030),
  price_inr numeric(14, 2) not null check (price_inr > 0),
  body_type text not null,
  fuel_type text not null check (fuel_type in ('Petrol', 'Diesel', 'Electric', 'Hybrid')),
  transmission text not null check (transmission in ('Automatic', 'Manual', 'Dual-Clutch', 'Single-Speed EV')),
  mileage text not null,
  engine text not null,
  power text not null,
  torque text not null,
  acceleration text not null,
  top_speed text not null,
  drivetrain text not null,
  seating integer not null default 5,
  ground_clearance text default '',
  boot_space text default '',
  safety_rating text default '5 Star',
  hero_image text not null,
  gallery jsonb not null default '[]'::jsonb,
  colors jsonb not null default '[]'::jsonb,
  features jsonb not null default '[]'::jsonb,
  highlights jsonb not null default '[]'::jsonb,
  description text not null,
  badge text,
  is_featured boolean not null default false,
  is_new_arrival boolean not null default false,
  is_best_seller boolean not null default false,
  is_demo boolean not null default true,
  stock_status text not null default 'Available' check (stock_status in ('Available', 'Limited', 'Reserved', 'On Order')),
  location text not null default 'Mumbai Flagship',
  created_at timestamptz not null default timezone('utc', now())
);

alter table public.vehicles enable row level security;

drop policy if exists "Authenticated users can view vehicles" on public.vehicles;
create policy "Authenticated users can view vehicles"
  on public.vehicles for select
  to authenticated, anon
  using (true);

create index if not exists idx_vehicles_brand on public.vehicles (brand);
create index if not exists idx_vehicles_fuel on public.vehicles (fuel_type);
create index if not exists idx_vehicles_year on public.vehicles (year);
create index if not exists idx_vehicles_price on public.vehicles (price_inr);

-- ----------------------------------------------------------------------------
-- 3. OFFERS (Exclusive Showroom Privileges)
-- ----------------------------------------------------------------------------
create table if not exists public.offers (
  id text primary key,
  title text not null,
  subtitle text not null,
  description text not null,
  code text unique not null,
  discount_label text not null,
  valid_until date not null,
  applicable_brands jsonb not null default '[]'::jsonb,
  image text not null,
  terms text not null default '',
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now())
);

alter table public.offers enable row level security;

drop policy if exists "Anyone can view active offers" on public.offers;
create policy "Anyone can view active offers"
  on public.offers for select
  to authenticated, anon
  using (is_active = true);

-- ----------------------------------------------------------------------------
-- 4. FAVORITES (Saved Vehicles per User)
-- ----------------------------------------------------------------------------
create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  vehicle_id text not null references public.vehicles(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  unique (user_id, vehicle_id)
);

alter table public.favorites enable row level security;

drop policy if exists "Users manage own favorites" on public.favorites;
create policy "Users manage own favorites"
  on public.favorites for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create index if not exists idx_favorites_vehicle_id on public.favorites (vehicle_id);

-- ----------------------------------------------------------------------------
-- 5. TEST DRIVE BOOKINGS
-- ----------------------------------------------------------------------------
create table if not exists public.test_drive_bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  vehicle_id text references public.vehicles(id) on delete set null,
  vehicle_name text not null,
  full_name text not null,
  email text not null,
  phone text not null,
  showroom_location text not null,
  preferred_date date not null,
  preferred_time text not null,
  selected_color text default '',
  notes text default '',
  status text not null default 'Pending' check (status in ('Pending', 'Confirmed', 'Completed', 'Cancelled')),
  created_at timestamptz not null default timezone('utc', now())
);

alter table public.test_drive_bookings enable row level security;

drop policy if exists "Users can view own test drives" on public.test_drive_bookings;
create policy "Users can view own test drives"
  on public.test_drive_bookings for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Authenticated users can book test drives" on public.test_drive_bookings;
create policy "Authenticated users can book test drives"
  on public.test_drive_bookings for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can cancel own test drives" on public.test_drive_bookings;
create policy "Users can cancel own test drives"
  on public.test_drive_bookings for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create index if not exists idx_test_drive_bookings_user_id on public.test_drive_bookings (user_id);
create index if not exists idx_test_drive_bookings_vehicle_id on public.test_drive_bookings (vehicle_id);

-- ----------------------------------------------------------------------------
-- 6. ENQUIRIES (Vehicle, Offer, Finance & General Showroom Enquiries)
-- ----------------------------------------------------------------------------
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  vehicle_id text references public.vehicles(id) on delete set null,
  vehicle_name text default '',
  enquiry_type text not null default 'Vehicle' check (enquiry_type in ('Vehicle', 'Offer', 'Finance', 'Service', 'General')),
  full_name text not null,
  email text not null,
  phone text not null,
  city text default '',
  message text not null,
  offer_code text default '',
  status text not null default 'Received' check (status in ('Received', 'In Review', 'Responded', 'Closed')),
  created_at timestamptz not null default timezone('utc', now())
);

alter table public.enquiries enable row level security;

drop policy if exists "Users can view own enquiries" on public.enquiries;
create policy "Users can view own enquiries"
  on public.enquiries for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Authenticated users can create enquiries" on public.enquiries;
create policy "Authenticated users can create enquiries"
  on public.enquiries for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create index if not exists idx_enquiries_user_id on public.enquiries (user_id);
create index if not exists idx_enquiries_vehicle_id on public.enquiries (vehicle_id);

-- ----------------------------------------------------------------------------
-- 7. NEWSLETTER SUBSCRIBERS
-- ----------------------------------------------------------------------------
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  created_at timestamptz not null default timezone('utc', now())
);

alter table public.newsletter_subscribers enable row level security;

drop policy if exists "Anyone can subscribe to newsletter" on public.newsletter_subscribers;
create policy "Anyone can subscribe to newsletter"
  on public.newsletter_subscribers for insert
  to authenticated, anon
  with check (char_length(trim(email)) > 5 and position('@' in email) > 1);

-- ----------------------------------------------------------------------------
-- 8. SEED DATA: DEMO OFFERS
-- ----------------------------------------------------------------------------
insert into public.offers (id, title, subtitle, description, code, discount_label, valid_until, applicable_brands, image, terms, is_active)
values
  (
    'offer-monsoon-ev',
    'Electric Concierge Privilege',
    'Complimentary 22 kW Home Wallbox & Installation',
    'Elevate your transition to electric mobility with a complimentary smart wallbox charger, home load assessment, and 3 years of zero-cost scheduled maintenance.',
    'AV-EV2027',
    'Worth ₹2.5 Lakh',
    '2027-03-31',
    '["Audi", "BMW", "Hyundai", "Porsche"]'::jsonb,
    '/images/audi-rs-etron-gt.jpg',
    'Applicable on select EV models booked through AutoVogue flagship galleries. Demo offer for showcase purposes.',
    true
  ),
  (
    'offer-tradein-upgrade',
    'Flagship Exchange Bonus',
    'Priority Trade-In Valuation + Loyalty Credit',
    'Trade in your current luxury or premium SUV with instant doorstep appraisal and unlock an additional exchange bonus on select performance models.',
    'AV-UPGRADE',
    'Up to ₹6.0 Lakh',
    '2027-02-28',
    '["BMW", "Mercedes-Benz", "Audi", "Toyota"]'::jsonb,
    '/images/mercedes-amg-gt.jpg',
    'Valid on vehicles registered under 6 years with documented service history. Demo offer for showcase purposes.',
    true
  ),
  (
    'offer-zero-down',
    'Bespoke 7.99% Finance Suite',
    'Tailored Tenures up to 84 Months',
    'Partnered with leading Indian private banking desks for fast-track approval, flexible balloon payments, and preferential interest rates.',
    'AV-FINANCE799',
    '7.99% p.a. APR*',
    '2027-04-30',
    '["BMW", "Mercedes-Benz", "Audi", "Porsche", "Toyota", "Hyundai", "Tata", "Mahindra"]'::jsonb,
    '/images/porsche-911-gts.jpg',
    'Subject to credit underwriting and bank approval. Indicative demo rate for showroom showcase.',
    true
  ),
  (
    'offer-ceramic-suite',
    'Atelier Protection Package',
    'Complimentary 9H Ceramic Coat on Indian Flagships',
    'Take delivery of select Tata, Mahindra, or Hyundai flagship SUVs with our in-house AutoVogue Detailing Atelier ceramic protection and interior shield.',
    'AV-SHIELD9H',
    'Complimentary',
    '2027-03-15',
    '["Tata", "Mahindra", "Hyundai"]'::jsonb,
    '/images/tata-front.jpg',
    'Performed prior to showroom handover at Mumbai, Delhi NCR, or Bengaluru galleries. Demo offer.',
    true
  )
on conflict (id) do nothing;

-- Note: Vehicle inventory seeds can be inserted directly using the AutoVogue
-- catalog JSON or the seed script in supabase/seed_vehicles.sql.
