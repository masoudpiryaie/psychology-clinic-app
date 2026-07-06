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

-- SEO / dashboard / payment patch
alter table public.doctors
  add column if not exists consultation_fee_amount integer not null default 850000,
  add column if not exists consultation_fee_currency text not null default 'تومان',
  add column if not exists consultation_duration_minutes integer not null default 50,
  add column if not exists show_pricing boolean not null default true;

alter table public.appointments
  add column if not exists fee_amount integer,
  add column if not exists fee_currency text not null default 'تومان',
  add column if not exists is_paid boolean not null default false,
  add column if not exists paid_at timestamptz;

update public.doctors
set consultation_fee_amount = coalesce(consultation_fee_amount, 850000),
    consultation_fee_currency = coalesce(consultation_fee_currency, 'تومان'),
    consultation_duration_minutes = coalesce(consultation_duration_minutes, 50),
    show_pricing = coalesce(show_pricing, true);

update public.appointments a
set fee_amount = coalesce(a.fee_amount, d.consultation_fee_amount, 850000),
    fee_currency = coalesce(a.fee_currency, d.consultation_fee_currency, 'تومان')
from public.doctors d
where a.doctor_id = d.id;

create index if not exists idx_appointments_payment on public.appointments(is_paid, start_at desc);

-- Doctors and admins both need to send appointment notifications to patients.
drop policy if exists "Admins insert notifications for patients" on public.notifications;
drop policy if exists "Staff insert notifications for patients" on public.notifications;
create policy "Staff insert notifications for patients" on public.notifications
for insert with check (public.is_staff());
