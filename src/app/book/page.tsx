import { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { BookForm } from "@/components/features/book-form";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "رزرو جلسه مشاوره",
  description: "انتخاب زمان مشاوره روانشناسی آنلاین با WhatsApp، Google Meet یا Bale.",
  alternates: { canonical: "/book" }
};

export default async function BookPage({ searchParams }: { searchParams: Promise<{ doctor?: string }> }) {
  const { doctor } = await searchParams;
  const supabase = await createClient();
  const { data: doctors } = await supabase
    .from("doctors")
    .select("id, name, title, consultation_fee_amount, consultation_fee_currency, consultation_duration_minutes, show_pricing")
    .eq("is_active", true);

  return (
    <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-[0.9fr_1.1fr]">
      <Card className="glass-card h-fit">
        <CardContent className="p-6">
          <Badge variant="mint">رزرو آنلاین</Badge>
          <h1 className="mt-4 text-3xl font-black leading-tight">یک زمان آرام برای صحبت انتخاب کنید</h1>
          <p className="mt-4 text-sm leading-8 text-muted-foreground">
            بعد از ثبت درخواست، نوتیفیکیشن داخل اپ و ایمیل دریافت می‌کنید. لینک جلسه پس از تأیید اضافه می‌شود.
          </p>
          <div className="mt-6 space-y-3 text-sm text-muted-foreground">
            <p className="rounded-2xl bg-white/70 p-4 dark:bg-white/5">مدت جلسه و تعرفه هر دکتر در فرم رزرو نمایش داده می‌شود</p>
            <p className="rounded-2xl bg-white/70 p-4 dark:bg-white/5">وضعیت اولیه: pending</p>
            <p className="rounded-2xl bg-white/70 p-4 dark:bg-white/5">روش‌ها: WhatsApp، Google Meet، Bale</p>
          </div>
        </CardContent>
      </Card>
      <BookForm doctors={doctors || []} doctorId={doctor} />
    </div>
  );
}
