-- Doctor appointments panel patch
-- Run this in Supabase SQL Editor if your database was already created.

alter table public.doctors
add column if not exists profile_id uuid references auth.users(id) on delete set null;

create index if not exists idx_doctors_profile_id on public.doctors(profile_id);

-- Allow admins to read all profiles, and assigned doctors to read patient profiles for their appointments.
drop policy if exists "Admins can read all profiles" on public.profiles;
create policy "Admins can read all profiles" on public.profiles
for select using (public.is_admin());

drop policy if exists "Assigned doctors can read patient profiles" on public.profiles;
create policy "Assigned doctors can read patient profiles" on public.profiles
for select using (
  exists (
    select 1
    from public.appointments a
    join public.doctors d on d.id = a.doctor_id
    where a.user_id = profiles.id
      and d.profile_id = auth.uid()
  )
);

-- Admins can view and update appointments.
drop policy if exists "Admins can read appointments" on public.appointments;
create policy "Admins can read appointments" on public.appointments
for select using (public.is_admin());

drop policy if exists "Admins can update appointments" on public.appointments;
create policy "Admins can update appointments" on public.appointments
for update using (public.is_admin()) with check (public.is_admin());

-- Assigned doctors can view and update appointments connected to their doctor profile.
drop policy if exists "Assigned doctors can read appointments" on public.appointments;
create policy "Assigned doctors can read appointments" on public.appointments
for select using (
  exists (
    select 1
    from public.doctors d
    where d.id = appointments.doctor_id
      and d.profile_id = auth.uid()
  )
);

drop policy if exists "Assigned doctors can update appointments" on public.appointments;
create policy "Assigned doctors can update appointments" on public.appointments
for update using (
  exists (
    select 1
    from public.doctors d
    where d.id = appointments.doctor_id
      and d.profile_id = auth.uid()
  )
) with check (
  exists (
    select 1
    from public.doctors d
    where d.id = appointments.doctor_id
      and d.profile_id = auth.uid()
  )
);

-- After you create/login the doctor's account, run these two lines with the real email:
-- update public.profiles set role = 'doctor' where id = (select id from auth.users where email = 'doctor@example.com');
-- update public.doctors set profile_id = (select id from auth.users where email = 'doctor@example.com') where slug = 'dr-nazanin-rad';
