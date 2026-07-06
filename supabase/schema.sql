-- MindCare Clinic Platform schema for Supabase PostgreSQL
-- Run in Supabase SQL Editor.

create extension if not exists "pgcrypto";

-- Enums
do $$ begin
  create type user_role as enum ('user', 'admin', 'doctor');
exception when duplicate_object then null; end $$;

do $$ begin
  create type appointment_status as enum ('pending', 'confirmed', 'cancelled', 'completed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type consultation_type as enum ('whatsapp', 'google_meet', 'bale');
exception when duplicate_object then null; end $$;

do $$ begin
  create type notification_event as enum ('appointment_created', 'appointment_confirmed', 'test_completed', 'blog_published', 'system');
exception when duplicate_object then null; end $$;

-- Public user mirror, requested as users table. Auth source of truth remains auth.users.
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique,
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  avatar_url text,
  role user_role not null default 'user',
  preferred_locale text not null default 'fa' check (preferred_locale in ('fa','en')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.doctors (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid unique references public.profiles(id) on delete set null,
  name text not null,
  slug text not null unique,
  title text not null,
  bio text not null,
  specialties text[] not null default '{}',
  experience text,
  avatar_url text,
  consultation_fee_amount integer not null default 850000,
  consultation_fee_currency text not null default 'تومان',
  consultation_duration_minutes integer not null default 50,
  show_pricing boolean not null default true,
  whatsapp_url text,
  google_meet_url text,
  bale_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.availability (
  id uuid primary key default gen_random_uuid(),
  doctor_id uuid not null references public.doctors(id) on delete cascade,
  start_at timestamptz not null,
  end_at timestamptz not null,
  is_available boolean not null default true,
  created_at timestamptz not null default now(),
  constraint availability_valid_time check (end_at > start_at)
);

create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  doctor_id uuid not null references public.doctors(id) on delete cascade,
  start_at timestamptz not null,
  end_at timestamptz not null,
  consultation_type consultation_type not null,
  status appointment_status not null default 'pending',
  notes text,
  meeting_url text,
  fee_amount integer,
  fee_currency text not null default 'تومان',
  is_paid boolean not null default false,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint appointments_valid_time check (end_at > start_at)
);

create table if not exists public.blog_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.blog_categories(id) on delete set null,
  author_id uuid references auth.users(id) on delete set null,
  title text not null,
  slug text not null unique,
  excerpt text not null,
  content text not null,
  is_published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.psychological_tests (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text not null,
  disclaimer text,
  estimated_minutes int not null default 5,
  thresholds jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.test_questions (
  id uuid primary key default gen_random_uuid(),
  test_id uuid not null references public.psychological_tests(id) on delete cascade,
  question text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  constraint test_questions_test_sort_unique unique (test_id, sort_order)
);

-- Answer options for each question.
create table if not exists public.test_answers (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.test_questions(id) on delete cascade,
  label text not null,
  score int not null default 0,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  constraint test_answers_question_sort_unique unique (question_id, sort_order)
);

create table if not exists public.test_results (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  test_id uuid not null references public.psychological_tests(id) on delete cascade,
  total_score int not null,
  severity text not null,
  interpretation text not null,
  answers jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  title text not null,
  body text not null,
  event_type notification_event not null default 'system',
  related_id uuid,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

-- Helpful indexes
create index if not exists idx_appointments_user_id on public.appointments(user_id);
create index if not exists idx_appointments_doctor_time on public.appointments(doctor_id, start_at);
create index if not exists idx_appointments_payment on public.appointments(is_paid, start_at desc);
create index if not exists idx_test_results_user_id on public.test_results(user_id, created_at desc);
create index if not exists idx_notifications_user_id on public.notifications(user_id, created_at desc);
create index if not exists idx_blog_posts_published on public.blog_posts(is_published, published_at desc);

-- updated_at helper
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles for each row execute function public.set_updated_at();

drop trigger if exists doctors_set_updated_at on public.doctors;
create trigger doctors_set_updated_at before update on public.doctors for each row execute function public.set_updated_at();

drop trigger if exists appointments_set_updated_at on public.appointments;
create trigger appointments_set_updated_at before update on public.appointments for each row execute function public.set_updated_at();

drop trigger if exists blog_posts_set_updated_at on public.blog_posts;
create trigger blog_posts_set_updated_at before update on public.blog_posts for each row execute function public.set_updated_at();

-- Create profile after signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.users (id, email) values (new.id, new.email) on conflict (id) do nothing;
  insert into public.profiles (id, full_name, phone, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data ->> 'phone',
    coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

-- RLS
alter table public.users enable row level security;
alter table public.profiles enable row level security;
alter table public.doctors enable row level security;
alter table public.availability enable row level security;
alter table public.appointments enable row level security;
alter table public.blog_categories enable row level security;
alter table public.blog_posts enable row level security;
alter table public.psychological_tests enable row level security;
alter table public.test_questions enable row level security;
alter table public.test_answers enable row level security;
alter table public.test_results enable row level security;
alter table public.notifications enable row level security;

-- Public read policies
create policy "Doctors are public" on public.doctors for select using (is_active = true);
create policy "Available slots are public" on public.availability for select using (is_available = true);
create policy "Published categories are public" on public.blog_categories for select using (true);
create policy "Published posts are public" on public.blog_posts for select using (is_published = true);
create policy "Active tests are public" on public.psychological_tests for select using (is_active = true);
create policy "Questions are public" on public.test_questions for select using (true);
create policy "Answers are public" on public.test_answers for select using (true);

-- Profile policies
create policy "Users can read own app user" on public.users for select using (auth.uid() = id);
create policy "Users can read own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can insert own profile" on public.profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

-- Appointment policies
create policy "Users can read own appointments" on public.appointments for select using (auth.uid() = user_id);
create policy "Users can create own appointments" on public.appointments for insert with check (auth.uid() = user_id);
create policy "Users can update own pending appointments" on public.appointments for update using (auth.uid() = user_id and status = 'pending') with check (auth.uid() = user_id);

-- Test result policies
create policy "Users can read own test results" on public.test_results for select using (auth.uid() = user_id);
create policy "Users can insert own test results" on public.test_results for insert with check (auth.uid() = user_id);

-- Notification policies
create policy "Users can read own notifications" on public.notifications for select using (auth.uid() = user_id);
create policy "Users can insert own notifications" on public.notifications for insert with check (auth.uid() = user_id);
create policy "Users can update own notifications" on public.notifications for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Admin helper
create or replace function public.is_admin()
returns boolean language sql stable as $$
  select exists(select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create policy "Admins manage doctors" on public.doctors for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage availability" on public.availability for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage blog categories" on public.blog_categories for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage blog posts" on public.blog_posts for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage tests" on public.psychological_tests for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage questions" on public.test_questions for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage answers" on public.test_answers for all using (public.is_admin()) with check (public.is_admin());
-- Doctor + Secretary/Admin dashboard patch
-- Run this in Supabase SQL Editor if your database was already created.

alter table public.doctors
  add column if not exists profile_id uuid references public.profiles(id) on delete set null;

create unique index if not exists doctors_profile_id_unique
  on public.doctors(profile_id) where profile_id is not null;

create table if not exists public.patient_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  author_id uuid references auth.users(id) on delete set null,
  appointment_id uuid references public.appointments(id) on delete set null,
  title text not null default 'یادداشت درمانگر',
  body text not null,
  visible_to_patient boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.patient_notes enable row level security;

create index if not exists idx_patient_notes_user_id on public.patient_notes(user_id, created_at desc);
create index if not exists idx_patient_notes_author_id on public.patient_notes(author_id, created_at desc);

-- Safer role helpers. These are SECURITY DEFINER to avoid RLS recursion.
create or replace function public.current_user_role()
returns user_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_user_role() = 'admin', false);
$$;

create or replace function public.is_doctor()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_user_role() = 'doctor', false);
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_user_role() in ('admin', 'doctor'), false);
$$;

create or replace function public.is_current_doctor_for_appointment(appointment_doctor_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.doctors d
    where d.id = appointment_doctor_id
      and d.profile_id = auth.uid()
      and public.current_user_role() = 'doctor'
  );
$$;

-- updated_at trigger for patient notes
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists patient_notes_set_updated_at on public.patient_notes;
create trigger patient_notes_set_updated_at
before update on public.patient_notes
for each row execute function public.set_updated_at();

-- Extra RLS policies. Drop before create to make the patch re-runnable.
drop policy if exists "Staff can read patient profiles" on public.profiles;
create policy "Staff can read patient profiles" on public.profiles
for select using (public.is_staff());

drop policy if exists "Admins can update profiles" on public.profiles;
create policy "Admins can update profiles" on public.profiles
for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Staff can read app users" on public.users;
create policy "Staff can read app users" on public.users
for select using (public.is_staff());

drop policy if exists "Admins read all appointments" on public.appointments;
create policy "Admins read all appointments" on public.appointments
for select using (public.is_admin());

drop policy if exists "Doctors read own appointments" on public.appointments;
create policy "Doctors read own appointments" on public.appointments
for select using (public.is_current_doctor_for_appointment(doctor_id));

drop policy if exists "Admins update all appointments" on public.appointments;
create policy "Admins update all appointments" on public.appointments
for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Doctors update own appointments" on public.appointments;
create policy "Doctors update own appointments" on public.appointments
for update using (public.is_current_doctor_for_appointment(doctor_id))
with check (public.is_current_doctor_for_appointment(doctor_id));

drop policy if exists "Staff read test results" on public.test_results;
create policy "Staff read test results" on public.test_results
for select using (public.is_staff());

drop policy if exists "Admins insert notifications for patients" on public.notifications;
create policy "Admins insert notifications for patients" on public.notifications
for insert with check (public.is_admin());

drop policy if exists "Admins read all notifications" on public.notifications;
create policy "Admins read all notifications" on public.notifications
for select using (public.is_admin());

drop policy if exists "Users read visible patient notes" on public.patient_notes;
create policy "Users read visible patient notes" on public.patient_notes
for select using (auth.uid() = user_id and visible_to_patient = true);

drop policy if exists "Staff read patient notes" on public.patient_notes;
create policy "Staff read patient notes" on public.patient_notes
for select using (
  public.is_admin()
  or exists (
    select 1 from public.appointments a
    where a.user_id = patient_notes.user_id
      and public.is_current_doctor_for_appointment(a.doctor_id)
  )
);

drop policy if exists "Staff insert patient notes" on public.patient_notes;
create policy "Staff insert patient notes" on public.patient_notes
for insert with check (
  public.is_admin()
  or exists (
    select 1 from public.appointments a
    where a.user_id = patient_notes.user_id
      and public.is_current_doctor_for_appointment(a.doctor_id)
  )
);

drop policy if exists "Staff update own patient notes" on public.patient_notes;
create policy "Staff update own patient notes" on public.patient_notes
for update using (public.is_admin() or author_id = auth.uid())
with check (public.is_admin() or author_id = auth.uid());

-- Allow admin to insert/edit tests, questions and answers. Existing policy names may already exist.
drop policy if exists "Admins manage doctors" on public.doctors;
create policy "Admins manage doctors" on public.doctors for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Doctors can read own doctor profile" on public.doctors;
create policy "Doctors can read own doctor profile" on public.doctors for select using (profile_id = auth.uid());

drop policy if exists "Admins manage tests" on public.psychological_tests;
create policy "Admins manage tests" on public.psychological_tests for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins manage questions" on public.test_questions;
create policy "Admins manage questions" on public.test_questions for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins manage answers" on public.test_answers;
create policy "Admins manage answers" on public.test_answers for all using (public.is_admin()) with check (public.is_admin());
