import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { CalendarPlus, MessageCircle, Send, Video, WalletCards } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { JsonLd } from "@/components/seo/json-ld";
import { clinicConfig, formatConsultationFee } from "@/config/clinic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: doctor } = await supabase.from("doctors").select("name, title, bio, slug, avatar_url").eq("slug", slug).maybeSingle();

  if (!doctor) return { title: "پروفایل روانشناس" };

  return {
    title: doctor.name,
    description: doctor.bio?.slice(0, 155) || doctor.title,
    alternates: { canonical: `/doctors/${doctor.slug}` },
    openGraph: {
      title: `${doctor.name} | ${clinicConfig.faName}`,
      description: doctor.title,
      images: [{ url: doctor.avatar_url || clinicConfig.defaultDoctorImage, alt: doctor.name }]
    }
  };
}

export default async function DoctorProfilePage({ params }: Props) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: doctor } = await supabase.from("doctors").select("*").eq("slug", slug).single();
  if (!doctor) notFound();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Physician",
          name: doctor.name,
          url: `${clinicConfig.siteUrl}/doctors/${doctor.slug}`,
          description: doctor.bio,
          image: doctor.avatar_url || `${clinicConfig.siteUrl}${clinicConfig.defaultDoctorImage}`,
          medicalSpecialty: doctor.specialties || ["Psychology"]
        }}
      />
      <Card className="glass-card overflow-hidden">
        <CardContent className="p-5 md:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <Avatar className="h-24 w-24 rounded-[2rem] md:h-28 md:w-28">
              <AvatarImage src={doctor.avatar_url || clinicConfig.defaultDoctorImage} alt={doctor.name} />
              <AvatarFallback>{doctor.name?.slice(0, 2)}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h1 className="text-2xl font-black md:text-3xl">{doctor.name}</h1>
              <p className="mt-2 text-sm text-muted-foreground md:text-base">{doctor.title}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {(doctor.specialties || []).map((item: string) => <Badge key={item} variant="lavender">{item}</Badge>)}
              </div>
              {clinicConfig.booking.showPricing && doctor.show_pricing !== false ? (
                <div className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-secondary/10 px-4 py-2 text-sm font-semibold text-primary">
                  <WalletCards className="h-4 w-4" />
                  تعرفه جلسه: {formatConsultationFee(doctor.consultation_fee_amount, doctor.consultation_fee_currency)}
                </div>
              ) : null}
            </div>
            <Button asChild size="lg"><Link href={`/book?doctor=${doctor.id}`}><CalendarPlus className="h-5 w-5" /> رزرو وقت</Link></Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-[1.4fr_0.6fr]">
        <Card className="glass-card">
          <CardContent className="p-6">
            <h2 className="text-xl font-black">بیوگرافی</h2>
            <p className="mt-4 leading-8 text-muted-foreground">{doctor.bio}</p>
            <h2 className="mt-8 text-xl font-black">تجربه کاری</h2>
            <p className="mt-4 leading-8 text-muted-foreground">{doctor.experience}</p>
          </CardContent>
        </Card>
        <Card className="glass-card">
          <CardContent className="space-y-3 p-6">
            <h2 className="text-xl font-black">روش‌های مشاوره</h2>
            <a href={doctor.whatsapp_url || "#"} className="flex items-center gap-3 rounded-2xl bg-white/75 p-4 text-sm font-semibold dark:bg-white/5"><MessageCircle className="h-5 w-5 text-primary" /> WhatsApp</a>
            <a href={doctor.google_meet_url || "#"} className="flex items-center gap-3 rounded-2xl bg-white/75 p-4 text-sm font-semibold dark:bg-white/5"><Video className="h-5 w-5 text-primary" /> Google Meet</a>
            <a href={doctor.bale_url || "#"} className="flex items-center gap-3 rounded-2xl bg-white/75 p-4 text-sm font-semibold dark:bg-white/5"><Send className="h-5 w-5 text-primary" /> Bale</a>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
