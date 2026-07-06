-- Seed data for demo. Run after schema.sql.

insert into public.doctors (name, slug, title, bio, specialties, experience, avatar_url, consultation_fee_amount, consultation_fee_currency, consultation_duration_minutes, show_pricing, whatsapp_url, google_meet_url, bale_url)
values (
  'دکتر نازنین راد',
  'dr-nazanin-rad',
  'روانشناس بالینی و طرحواره‌درمانگر',
  'دکتر نازنین راد در زمینه مدیریت استرس، خلق پایین، سازگاری با مهاجرت و طرحواره‌درمانی فعالیت می‌کند. رویکرد او آرام، ساختارمند و مناسب افرادی است که به دنبال شناخت الگوهای هیجانی و رفتاری خود هستند.',
  array['مدیریت استرس', 'افسردگی', 'افسردگی مهاجرت', 'Schema Therapy'],
  'بیش از ۸ سال تجربه کار بالینی، برگزاری جلسات فردی آنلاین و طراحی برنامه‌های پیگیری برای مراجعان فارسی‌زبان و انگلیسی‌زبان.',
  '/images/doctor-portrait.svg',
  850000,
  'تومان',
  50,
  true,
  'https://wa.me/491234567890',
  'https://meet.google.com/demo-demo-demo',
  'https://ble.ir/mindcare_demo'
)
on conflict (slug) do nothing;

insert into public.blog_categories (name, slug, description) values
  ('استرس', 'stress', 'راهنماهای مدیریت استرس روزمره'),
  ('افسردگی', 'depression', 'آموزش‌های پایه درباره خلق پایین و کمک‌گرفتن'),
  ('سلامت روان مهاجرت', 'migration-mental-health', 'سازگاری، تنهایی و فشارهای مهاجرت'),
  ('راهنماهای درمان', 'therapy-guides', 'آشنایی با مسیرهای درمان و مراقبت روان')
on conflict (slug) do nothing;

insert into public.blog_posts (category_id, title, slug, excerpt, content, is_published, published_at)
select id, 'چطور استرس روزانه را بهتر مدیریت کنیم؟', 'daily-stress-management',
'چند روش ساده برای شناخت نشانه‌های فشار روانی و ساختن روتین آرام‌تر.',
'## استرس روزانه چیست؟\n\nاسترس همیشه به معنی مشکل بزرگ نیست. گاهی حجم کار، نگرانی مالی، مهاجرت یا روابط باعث می‌شود بدن و ذهن در حالت آماده‌باش بماند.\n\n## چند قدم ساده\n\n- کارها را کوچک‌تر کنید.\n- زمان کوتاه برای تنفس آرام بگذارید.\n- خواب و تغذیه را جدی بگیرید.\n- وقتی فشار ادامه‌دار است، با متخصص صحبت کنید.\n\nاین متن جایگزین درمان نیست، اما می‌تواند شروع خوبی برای مراقبت روزانه باشد.',
true, now()
from public.blog_categories where slug = 'stress'
on conflict (slug) do nothing;

insert into public.blog_posts (category_id, title, slug, excerpt, content, is_published, published_at)
select id, 'افسردگی مهاجرت؛ چرا بعضی روزها سنگین‌تر می‌شود؟', 'migration-depression-guide',
'مهاجرت می‌تواند با تنهایی، ابهام و فشار هویتی همراه شود. این مقاله نگاه ساده‌ای به این تجربه دارد.',
'## فشار روانی در مهاجرت\n\nزندگی در کشور جدید فقط تغییر مکان نیست. زبان، کار، رابطه‌ها و احساس تعلق هم تغییر می‌کنند.\n\n## چه چیزی کمک می‌کند؟\n\nساختن روتین، ارتباط با افراد امن، کمک گرفتن از متخصص و داشتن انتظار واقع‌بینانه می‌تواند مسیر را قابل تحمل‌تر کند.\n\nاگر احساس می‌کنید وضعیت شما ادامه‌دار و سنگین است، بهتر است با روانشناس یا پزشک صحبت کنید.',
true, now()
from public.blog_categories where slug = 'migration-mental-health'
on conflict (slug) do nothing;

insert into public.blog_posts (category_id, title, slug, excerpt, content, is_published, published_at)
select id, 'طرحواره‌درمانی به زبان ساده', 'schema-therapy-intro',
'طرحواره‌درمانی کمک می‌کند الگوهای تکراری رابطه، احساس و رفتار را بهتر بشناسیم.',
'## طرحواره چیست؟\n\nطرحواره‌ها الگوهای عمیقی هستند که روی برداشت ما از خودمان، دیگران و رابطه‌ها اثر می‌گذارند.\n\n## هدف درمان\n\nهدف این نیست که فرد سرزنش شود. هدف این است که الگوها دیده شوند و راه‌های سالم‌تر برای پاسخ دادن ساخته شود.\n\nاین مقاله فقط معرفی کوتاه است و برای درمان، جلسه تخصصی لازم است.',
true, now()
from public.blog_categories where slug = 'therapy-guides'
on conflict (slug) do nothing;

-- Demo tests. These are original demo questions, not official copyrighted BDI/BAI questionnaires.
with inserted_tests as (
  insert into public.psychological_tests (title, slug, description, disclaimer, estimated_minutes, thresholds)
  values
  ('غربالگری خلق پایین - نسخه دمو', 'depression-screening-demo', 'چند سوال ساده برای بررسی اولیه خلق پایین در روزهای اخیر. این تست نسخه رسمی BDI نیست.', 'این تست تشخیص قطعی نیست و فقط برای آگاهی اولیه استفاده می‌شود.', 4,
   '[{"label":"کم","min":0,"max":4,"interpretation":"نشانه‌ها در سطح کم دیده می‌شوند. مراقبت روزانه و پیگیری وضعیت مفید است."},{"label":"متوسط","min":5,"max":9,"interpretation":"برخی نشانه‌ها قابل توجه هستند. صحبت با متخصص می‌تواند کمک‌کننده باشد."},{"label":"شدید","min":10,"max":15,"interpretation":"شدت نشانه‌ها بالاتر است. بهتر است ارزیابی تخصصی انجام شود."}]'::jsonb),
  ('غربالگری اضطراب - نسخه دمو', 'anxiety-screening-demo', 'بررسی اولیه نگرانی، تنش و فشار ذهنی. این تست نسخه رسمی BAI نیست.', 'این تست جایگزین تشخیص یا درمان تخصصی نیست.', 4,
   '[{"label":"کم","min":0,"max":4,"interpretation":"سطح اضطراب گزارش‌شده کم است."},{"label":"متوسط","min":5,"max":9,"interpretation":"سطح اضطراب متوسط است و بهتر است عوامل فشار بررسی شود."},{"label":"شدید","min":10,"max":15,"interpretation":"سطح اضطراب بالا گزارش شده و ارزیابی تخصصی پیشنهاد می‌شود."}]'::jsonb),
  ('تست استرس روزانه', 'stress-screening', 'بررسی فشار روزانه، خستگی ذهنی و نیاز به تنظیم روتین.', 'نتیجه فقط برای شناخت اولیه است.', 3,
   '[{"label":"کم","min":0,"max":4,"interpretation":"فشار در محدوده کم است."},{"label":"متوسط","min":5,"max":9,"interpretation":"فشار روزانه قابل توجه است و روتین آرام‌سازی می‌تواند کمک کند."},{"label":"شدید","min":10,"max":15,"interpretation":"فشار بالاست و بهتر است حمایت تخصصی گرفته شود."}]'::jsonb),
  ('افسردگی مهاجرت - نسخه دمو', 'migration-depression-screening', 'سوال‌هایی درباره تنهایی، تعلق و فشار سازگاری در مهاجرت.', 'این تست تشخیص پزشکی نیست.', 5,
   '[{"label":"کم","min":0,"max":4,"interpretation":"فشار سازگاری کم گزارش شده است."},{"label":"متوسط","min":5,"max":9,"interpretation":"فشار مهاجرت قابل توجه است. ارتباط اجتماعی و کمک حرفه‌ای می‌تواند مفید باشد."},{"label":"شدید","min":10,"max":15,"interpretation":"احساس فشار و تنهایی بالاست. ارزیابی تخصصی پیشنهاد می‌شود."}]'::jsonb),
  ('پرسشنامه طرحواره درمانی - نسخه کوتاه دمو', 'schema-therapy-short-demo', 'چند سوال کوتاه برای شناخت الگوهای تکراری هیجانی و رابطه‌ای.', 'این نسخه فقط دمو است و جایگزین پرسشنامه معتبر طرحواره نیست.', 6,
   '[{"label":"کم","min":0,"max":4,"interpretation":"شدت الگوهای گزارش‌شده کم است."},{"label":"متوسط","min":5,"max":9,"interpretation":"برخی الگوهای تکراری دیده می‌شود و بررسی بیشتر مفید است."},{"label":"شدید","min":10,"max":15,"interpretation":"الگوها پررنگ‌تر هستند و کار درمانی ساختارمند می‌تواند کمک کند."}]'::jsonb)
  on conflict (slug) do update set title = excluded.title
  returning id, slug
), questions as (
  insert into public.test_questions (test_id, question, sort_order)
  select id, q.question, q.sort_order
  from inserted_tests t
  cross join lateral (
    values
      ('در روزهای اخیر، انجام کارهای معمول چقدر برای شما سخت شده است؟', 1),
      ('چقدر احساس کرده‌اید انرژی ذهنی شما پایین است؟', 2),
      ('چقدر تمرکز روی کار یا درس برایتان دشوار بوده است؟', 3),
      ('چقدر احساس فاصله از دیگران داشته‌اید؟', 4),
      ('چقدر نیاز داشتید کسی با آرامش شما را بشنود؟', 5)
  ) as q(question, sort_order)
  where t.slug in ('depression-screening-demo','anxiety-screening-demo','stress-screening','migration-depression-screening','schema-therapy-short-demo')
  returning id
)
insert into public.test_answers (question_id, label, score, sort_order)
select q.id, a.label, a.score, a.sort_order
from questions q
cross join lateral (
  values
    ('اصلاً یا خیلی کم', 0, 1),
    ('گاهی', 1, 2),
    ('زیاد', 2, 3),
    ('تقریباً همیشه', 3, 4)
) as a(label, score, sort_order)
on conflict do nothing;
