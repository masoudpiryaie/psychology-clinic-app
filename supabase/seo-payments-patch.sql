-- SEO + pricing + payment patch
-- Run this if you already have the doctor/admin dashboard patch installed.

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

drop policy if exists "Admins insert notifications for patients" on public.notifications;
drop policy if exists "Staff insert notifications for patients" on public.notifications;
create policy "Staff insert notifications for patients" on public.notifications
for insert with check (public.is_staff());
