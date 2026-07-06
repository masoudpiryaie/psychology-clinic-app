import Link from "next/link";
import { Metadata } from "next";
import {
  ArrowLeft,
  Brain,
  CalendarCheck2,
  ClipboardList,
  ShieldCheck,
  Sparkles,
  WalletCards,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { DoctorCard } from "@/components/features/doctor-card";
import { ArticleCard } from "@/components/features/article-card";
import { SectionHeading } from "@/components/features/section-heading";
import { JsonLd } from "@/components/seo/json-ld";
import { clinicConfig, formatConsultationFee } from "@/config/clinic";

export const metadata: Metadata = {
  title: "خانه",
  description:
    "رزرو آنلاین جلسه روانشناسی، تست‌های سلامت روان و مقالات تخصصی درباره استرس، افسردگی مهاجرت و طرحواره درمانی.",
  alternates: { canonical: "/" },
};

const features = [
  {
    icon: CalendarCheck2,
    title: "رزرو سریع",
    text: "انتخاب تاریخ، ساعت و نوع جلسه در چند مرحله کوتاه.",
  },
  {
    icon: ClipboardList,
    title: "تست‌های روانشناسی",
    text: "پرسشنامه‌های مرحله‌ای با ذخیره نتیجه در حساب کاربری.",
  },
  {
    icon: ShieldCheck,
    title: "محیط امن",
    text: "طراحی آرام، دسترسی نقش‌محور و داشبورد شخصی.",
  },
];

export default async function HomePage() {
  const supabase = await createClient();
  const [{ data: doctors }, { data: posts }] = await Promise.all([
    supabase.from("doctors").select("*").eq("is_active", true).limit(1),
    supabase
      .from("blog_posts")
      .select("*, blog_categories(name)")
      .eq("is_published", true)
      .order("published_at", { ascending: false })
      .limit(3),
  ]);

  const doctor = doctors?.[0];
  const doctorImage = doctor?.avatar_url || clinicConfig.defaultDoctorImage;

  return (
    <div className="space-y-10 md:space-y-14">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "MedicalBusiness",
          name: clinicConfig.faName,
          url: clinicConfig.siteUrl,
          description: clinicConfig.description,
          medicalSpecialty: ["Psychology", "MentalHealth"],
          image: `${clinicConfig.siteUrl}${clinicConfig.defaultDoctorImage}`,
          potentialAction: {
            "@type": "ReserveAction",
            target: `${clinicConfig.siteUrl}/book`,
          },
        }}
      />

      <section className="relative overflow-hidden rounded-[2rem] glass-card p-4 md:p-8 lg:p-10">
        <div className="absolute -left-10 -top-10 h-36 w-36 rounded-full bg-secondary/30 blur-3xl md:h-48 md:w-48" />
        <div className="absolute -right-8 bottom-0 h-36 w-36 rounded-full bg-accent/30 blur-3xl md:h-48 md:w-48" />
        <div className="relative grid gap-6 lg:grid-cols-[1fr_0.82fr] lg:items-center">
          <div className="space-y-4 md:space-y-5">
            <Badge variant="mint">
              <Sparkles className="ml-1 h-3 w-3" /> مراقبت روان، ساده و قابل
              اعتماد
            </Badge>
            <h1 className="text-3xl font-black leading-[1.28] tracking-tight md:text-5xl lg:text-6xl">
              رزرو آنلاین مشاوره روانشناسی، آرام و منظم
            </h1>
            <p className="max-w-2xl text-sm leading-8 text-muted-foreground md:text-base lg:text-lg">
              کاربران می‌توانند پروفایل روانشناس را ببینند، جلسه رزرو کنند،
              تست‌های سلامت روان انجام دهند و نتیجه‌ها را در حساب کاربری خود
              دنبال کنند.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/book">
                  رزرو وقت <ArrowLeft className="h-5 w-5" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/tests">شروع تست‌ها</Link>
              </Button>
            </div>
            {/* {clinicConfig.booking.showPricing ? (
              <div className="flex w-fit items-center gap-3 rounded-3xl border border-secondary/30 bg-white/70 px-4 py-3 text-sm shadow-sm dark:bg-white/5">
                <WalletCards className="h-5 w-5 text-primary" />
                <span>تعرفه جلسه از {formatConsultationFee(doctor?.consultation_fee_amount || clinicConfig.booking.defaultFeeAmount, doctor?.consultation_fee_currency || clinicConfig.booking.defaultFeeCurrency)}</span>
              </div>
            ) : null} */}
          </div>

          <div className="rounded-[2rem] bg-white/70 p-3 shadow-soft dark:bg-white/5 md:p-4">
            <div className="relative overflow-hidden rounded-[1.6rem] bg-gradient-to-br from-primary/15 via-secondary/20 to-accent/20 p-4 md:p-5">
              <div className="grid gap-4 sm:grid-cols-[0.85fr_1fr] sm:items-center lg:grid-cols-1">
                <div className="relative mx-auto aspect-[4/5] w-full max-w-[240px] overflow-hidden rounded-[1.7rem] bg-white/70 shadow-soft md:max-w-[300px]">
                  <img
                    src={doctorImage}
                    alt={doctor?.name || "روانشناس کلینیک"}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="space-y-3 rounded-3xl bg-white/75 p-4 dark:bg-slate-900/50">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-muted-foreground">
                        روانشناس منتخب
                      </p>
                      <p className="text-lg font-black md:text-2xl">
                        {doctor?.name || "دکتر طهورا مظاهری"}
                      </p>
                    </div>
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                      <Brain />
                    </span>
                  </div>
                  <p className="text-sm leading-7 text-muted-foreground">
                    {doctor?.title ||
                      "مشاوره فردی، استرس، افسردگی مهاجرت و طرحواره درمانی"}
                  </p>
                  <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
                    <span className="rounded-2xl bg-white/80 p-3 dark:bg-white/5">
                      جلسه آنلاین
                    </span>
                    <span className="rounded-2xl bg-white/80 p-3 dark:bg-white/5">
                      Google Meet
                    </span>
                    <span className="rounded-2xl bg-white/80 p-3 dark:bg-white/5">
                      WhatsApp
                    </span>
                    <span className="rounded-2xl bg-white/80 p-3 dark:bg-white/5">
                      Bale
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {features.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.title} className="glass-card">
              <CardContent className="p-5">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Icon />
                </div>
                <h3 className="text-lg font-black">{item.title}</h3>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">
                  {item.text}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </section>

      <section>
        <SectionHeading
          kicker="روانشناس"
          title="پروفایل درمانگر"
          description="بیوگرافی، تخصص‌ها، تجربه و مسیرهای ارتباطی در یک صفحه قابل اعتماد."
        />
        {doctor ? (
          <DoctorCard doctor={doctor} />
        ) : (
          <p>برای نمایش پزشک، seed.sql را اجرا کنید.</p>
        )}
      </section>

      <section>
        <SectionHeading
          kicker="بلاگ"
          title="مقالات سلامت روان"
          description="محتوای سبک، خوانا و مناسب SEO برای موضوعاتی مثل استرس، افسردگی و مهاجرت."
        />
        <div className="grid gap-4 md:grid-cols-3">
          {(posts || []).map((post) => (
            <ArticleCard key={post.id} post={post} />
          ))}
        </div>
      </section>
    </div>
  );
}
