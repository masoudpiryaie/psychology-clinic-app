# MindCare Clinic Platform

Next.js 15 + TypeScript + Tailwind + Supabase project for a psychology clinic platform.

## Main features

- Mobile-first Persian UI
- Supabase Auth with Email/Password and Google OAuth support
- Patient profile + dashboard in one page: `/profile`
- Doctor dashboard: `/doctor/dashboard`
- Admin/Secretary dashboard: `/admin`
- Appointment booking with pending/confirmed/cancelled/completed statuses
- Payment checkbox for doctor/admin/secretary
- Consultation pricing block in booking UI
- Psychological tests and stored results
- Blog CMS for admin
- SEO: metadata, canonical URLs, Open Graph, Twitter metadata, robots, sitemap, manifest and JSON-LD

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

For Windows PowerShell:

```bash
copy .env.example .env.local
npm run dev
```

## Environment variables

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
DATABASE_URL=
RESEND_API_KEY=
EMAIL_FROM="MindCare <noreply@example.com>"
NEXT_PUBLIC_SHOW_BOOKING_PRICING=true
```

If later you want to hide the consultation fee block, set:

```env
NEXT_PUBLIC_SHOW_BOOKING_PRICING=false
```

## Supabase setup

For a fresh database, run these files in this order:

1. `supabase/schema.sql`
2. `supabase/doctor-admin-patch.sql`
3. `supabase/seed.sql`

If you already ran the old schema before and you have not installed doctor/admin dashboards yet, run:

```txt
supabase/doctor-admin-patch.sql
```

If you already installed the previous doctor/admin dashboard ZIP and only need the new SEO/pricing/payment changes, run:

```txt
supabase/seo-payments-patch.sql
```

This patch adds:

- `doctors.profile_id`
- doctor pricing fields
- appointment payment fields
- `patient_notes`
- doctor/admin RLS policies
- staff notification insert policy

## Create admin account

Sign up in the app, then run:

```sql
update public.profiles
set role = 'admin'
where id = (
  select id from auth.users where email = 'YOUR_ADMIN_EMAIL@example.com'
);
```

Admin dashboard:

```txt
/admin
```

## Create doctor account

Sign up with the doctor's email, then run:

```sql
update public.profiles
set role = 'doctor'
where id = (
  select id from auth.users where email = 'DOCTOR_EMAIL@example.com'
);

update public.doctors
set profile_id = (
  select id from auth.users where email = 'DOCTOR_EMAIL@example.com'
)
where slug = 'dr-nazanin-rad';
```

Doctor dashboard:

```txt
/doctor/dashboard
```

## Replace doctor image

The current homepage image is a placeholder:

```txt
public/images/doctor-portrait.svg
```

Replace it with a real doctor photo and update the `avatar_url` in the `doctors` table if needed.

## Important note

The included psychological tests are demo versions and are not medical diagnosis tools. For a real clinic, use licensed/validated questionnaires and add GDPR/privacy consent flows.
