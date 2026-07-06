import { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Bell, CalendarCheck2, ClipboardList, StickyNote, UserRound } from "lucide-react";
import { ProfileForm } from "@/components/features/profile-form";
import { createClient } from "@/lib/supabase/server";
import { formatPersianDate } from "@/lib/utils";
import { formatConsultationFee } from "@/config/clinic";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "پروفایل و داشبورد کاربر",
  description: "مشاهده رزروها، نتایج تست‌ها، پیام‌های کلینیک و ویرایش اطلاعات کاربری."
};

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login?next=/profile");

  let { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();

  if (!profile) {
    const { data: createdProfile } = await supabase
      .from("profiles")
      .insert({
        id: user.id,
        full_name: user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split("@")[0] || "User",
        avatar_url: user.user_metadata?.avatar_url || user.user_metadata?.picture || null
      })
      .select("*")
      .single();

    profile = createdProfile;
  }

  const [{ data: appointments }, { data: results }, { data: notifications }, { data: notes }] = await Promise.all([
    supabase.from("appointments").select("*, doctors(name)").eq("user_id", user.id).order("start_at", { ascending: false }).limit(6),
    supabase.from("test_results").select("*, psychological_tests(title)").eq("user_id", user.id).order("created_at", { ascending: false }).limit(6),
    supabase.from("notifications").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(6),
    supabase.from("patient_notes").select("*").eq("user_id", user.id).eq("visible_to_patient", true).order("created_at", { ascending: false }).limit(6)
  ]);

  const dashboardHref = profile?.role === "admin" ? "/admin" : profile?.role === "doctor" ? "/doctor/dashboard" : null;

  return (
    <div className="space-y-6">
      <div className="rounded-[2rem] glass-card p-5 md:p-8">
        <Badge variant="mint"><UserRound className="ml-1 h-3 w-3" /> پروفایل و داشبورد</Badge>
        <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-2xl font-black leading-tight md:text-4xl">سلام {profile?.full_name || user.email?.split("@")[0] || "دوست عزیز"}</h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
              رزروها، نتایج تست‌ها، پیام‌های کلینیک و اطلاعات حساب کاربری شما در همین صفحه قرار دارد.
            </p>
          </div>
          <div className="flex gap-2">
            <Button asChild variant="soft"><Link href="/book">رزرو جدید</Link></Button>
            {dashboardHref ? <Button asChild variant="secondary"><Link href={dashboardHref}>داشبورد کاری</Link></Button> : null}
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card className="glass-card"><CardContent className="p-5"><CalendarCheck2 className="mb-4 h-7 w-7 text-primary" /><p className="text-sm text-muted-foreground">جلسات</p><p className="text-3xl font-black">{appointments?.length || 0}</p></CardContent></Card>
        <Card className="glass-card"><CardContent className="p-5"><ClipboardList className="mb-4 h-7 w-7 text-primary" /><p className="text-sm text-muted-foreground">نتایج تست</p><p className="text-3xl font-black">{results?.length || 0}</p></CardContent></Card>
        <Card className="glass-card"><CardContent className="p-5"><Bell className="mb-4 h-7 w-7 text-primary" /><p className="text-sm text-muted-foreground">نوتیفیکیشن</p><p className="text-3xl font-black">{notifications?.length || 0}</p></CardContent></Card>
        <Card className="glass-card"><CardContent className="p-5"><StickyNote className="mb-4 h-7 w-7 text-primary" /><p className="text-sm text-muted-foreground">یادداشت‌ها</p><p className="text-3xl font-black">{notes?.length || 0}</p></CardContent></Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-[0.85fr_1.15fr]">
        <ProfileForm profile={profile} compact />

        <Card className="glass-card">
          <CardContent className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-black">رزروهای اخیر</h2>
              <Button asChild variant="soft" size="sm"><Link href="/book">رزرو جدید</Link></Button>
            </div>
            <div className="space-y-3">
              {(appointments || []).map((item: any) => (
                <div key={item.id} className="rounded-2xl bg-white/70 p-4 dark:bg-white/5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-bold">{item.doctors?.name}</p>
                    <Badge variant={item.status === "confirmed" ? "mint" : "warning"}>{item.status}</Badge>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{formatPersianDate(item.start_at)} · {item.consultation_type}</p>
                  <div className="mt-2 flex flex-wrap gap-2 text-xs">
                    <Badge variant={item.is_paid ? "mint" : "warning"}>{item.is_paid ? "پرداخت شده" : "پرداخت نشده"}</Badge>
                    <span className="rounded-full bg-white/70 px-3 py-1 text-muted-foreground dark:bg-white/5">{formatConsultationFee(item.fee_amount, item.fee_currency)}</span>
                  </div>
                  {item.meeting_url ? <a href={item.meeting_url} className="mt-2 block text-sm font-bold text-primary" target="_blank">لینک جلسه</a> : null}
                </div>
              ))}
              {!appointments?.length ? <p className="text-sm text-muted-foreground">هنوز رزروی ثبت نشده است.</p> : null}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="glass-card">
          <CardContent className="p-5">
            <h2 className="mb-4 text-xl font-black">تاریخچه تست‌ها</h2>
            <div className="space-y-3">
              {(results || []).map((item: any) => (
                <div key={item.id} className="rounded-2xl bg-white/70 p-4 dark:bg-white/5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-bold">{item.psychological_tests?.title}</p>
                    <Badge variant="lavender">{item.severity}</Badge>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">امتیاز: {item.total_score} · {formatPersianDate(item.created_at)}</p>
                  <p className="mt-2 text-sm leading-7 text-muted-foreground">{item.interpretation}</p>
                </div>
              ))}
              {!results?.length ? <p className="text-sm text-muted-foreground">هنوز نتیجه‌ای ذخیره نشده است.</p> : null}
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-5">
            <h2 className="mb-4 text-xl font-black">یادداشت‌ها و پیام‌های کلینیک</h2>
            <div className="space-y-3">
              {(notes || []).map((item: any) => (
                <div key={`note-${item.id}`} className="rounded-2xl bg-white/70 p-4 dark:bg-white/5">
                  <p className="font-bold">{item.title}</p>
                  <p className="mt-2 text-sm leading-7 text-muted-foreground">{item.body}</p>
                  <p className="mt-2 text-xs text-muted-foreground">{formatPersianDate(item.created_at)}</p>
                </div>
              ))}
              {(notifications || []).map((item: any) => (
                <div key={`notification-${item.id}`} className="rounded-2xl bg-white/70 p-4 dark:bg-white/5">
                  <p className="font-bold">{item.title}</p>
                  <p className="mt-2 text-sm leading-7 text-muted-foreground">{item.body}</p>
                </div>
              ))}
              {!notes?.length && !notifications?.length ? <p className="text-sm text-muted-foreground">هنوز پیام یا یادداشت قابل مشاهده‌ای ثبت نشده است.</p> : null}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
