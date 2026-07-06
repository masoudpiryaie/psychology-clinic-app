import Link from "next/link";
import { Metadata } from "next";
import { CalendarDays, CheckCircle2, Clock3, UsersRound } from "lucide-react";
import { requireRole } from "@/lib/staff-auth";
import { CalendarView, getCalendarRange, toDateInputValue } from "@/lib/date-range";
import { formatPersianDate } from "@/lib/utils";
import { formatConsultationFee } from "@/config/clinic";
import { AppointmentStatusForm } from "@/components/staff/appointment-status-form";
import { CalendarViewSwitcher } from "@/components/staff/calendar-view-switcher";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = { title: "داشبورد دکتر" };

type Props = { searchParams: Promise<{ view?: string; date?: string }> };

const statusLabel: Record<string, string> = {
  pending: "در انتظار",
  confirmed: "تأیید شده",
  cancelled: "لغو شده",
  completed: "انجام شده"
};

function statusVariant(status: string) {
  if (status === "confirmed") return "mint" as const;
  if (status === "completed") return "lavender" as const;
  if (status === "cancelled") return "outline" as const;
  return "warning" as const;
}

export default async function DoctorDashboardPage({ searchParams }: Props) {
  const params = await searchParams;
  const view = ["day", "week", "month"].includes(params.view || "") ? (params.view as CalendarView) : "day";
  const date = params.date || toDateInputValue();
  const { start, end } = getCalendarRange(view, date);

  const { supabase, profile } = await requireRole(["doctor"]);

  const { data: doctor } = await supabase
    .from("doctors")
    .select("id, name, title, slug")
    .eq("profile_id", profile.id)
    .maybeSingle();

  if (!doctor) {
    return (
      <div className="rounded-[2rem] glass-card p-6 md:p-8">
        <Badge variant="warning">اکانت دکتر هنوز وصل نشده</Badge>
        <h1 className="mt-4 text-2xl font-black">پروفایل دکتر برای این حساب پیدا نشد.</h1>
        <p className="mt-3 text-sm leading-7 text-muted-foreground">
          نقش کاربر شما doctor است، اما هنوز رکورد جدول doctors به این پروفایل وصل نشده. در Supabase باید فیلد <span dir="ltr">doctors.profile_id</span> را برابر id این کاربر بگذاری.
        </p>
      </div>
    );
  }

  const [{ data: appointments }, { data: calendarAppointments }] = await Promise.all([
    supabase
      .from("appointments")
      .select("*")
      .eq("doctor_id", doctor.id)
      .order("start_at", { ascending: false })
      .limit(80),
    supabase
      .from("appointments")
      .select("*")
      .eq("doctor_id", doctor.id)
      .gte("start_at", start.toISOString())
      .lt("start_at", end.toISOString())
      .order("start_at", { ascending: true })
  ]);

  const patientIds = Array.from(new Set([...(appointments || []), ...(calendarAppointments || [])].map((item: any) => item.user_id)));
  const { data: patientProfiles } = patientIds.length
    ? await supabase.from("profiles").select("id, full_name, phone, avatar_url").in("id", patientIds)
    : { data: [] as any[] };

  const patientById = new Map((patientProfiles || []).map((p: any) => [p.id, p]));
  const now = Date.now();
  const pending = (appointments || []).filter((item: any) => item.status === "pending");
  const upcoming = (appointments || []).filter((item: any) => new Date(item.start_at).getTime() >= now && ["pending", "confirmed"].includes(item.status));
  const past = (appointments || []).filter((item: any) => new Date(item.start_at).getTime() < now || ["completed", "cancelled"].includes(item.status));
  const uniquePatients = new Set((appointments || []).map((item: any) => item.user_id)).size;

  return (
    <div className="space-y-6">
      <div className="rounded-[2rem] glass-card p-6 md:p-8">
        <Badge variant="mint">داشبورد دکتر</Badge>
        <h1 className="mt-4 text-3xl font-black">سلام دکتر {doctor.name}</h1>
        <p className="mt-3 text-sm leading-7 text-muted-foreground">
          اینجا می‌توانید مراجع‌ها، درخواست‌های جدید، جلسات آینده و جلسات گذشته را مدیریت کنید.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card className="glass-card"><CardContent className="p-5"><UsersRound className="mb-4 h-7 w-7 text-primary" /><p className="text-sm text-muted-foreground">مراجع‌ها</p><p className="text-3xl font-black">{uniquePatients}</p></CardContent></Card>
        <Card className="glass-card"><CardContent className="p-5"><Clock3 className="mb-4 h-7 w-7 text-primary" /><p className="text-sm text-muted-foreground">در انتظار</p><p className="text-3xl font-black">{pending.length}</p></CardContent></Card>
        <Card className="glass-card"><CardContent className="p-5"><CalendarDays className="mb-4 h-7 w-7 text-primary" /><p className="text-sm text-muted-foreground">جلسات آینده</p><p className="text-3xl font-black">{upcoming.length}</p></CardContent></Card>
        <Card className="glass-card"><CardContent className="p-5"><CheckCircle2 className="mb-4 h-7 w-7 text-primary" /><p className="text-sm text-muted-foreground">گذشته/انجام شده</p><p className="text-3xl font-black">{past.length}</p></CardContent></Card>
      </div>

      <Card className="glass-card">
        <CardContent className="p-5">
          <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <h2 className="text-xl font-black">برنامه {view === "day" ? "روزانه" : view === "week" ? "هفتگی" : "ماهیانه"}</h2>
            <CalendarViewSwitcher basePath="/doctor/dashboard" view={view} date={date} />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-right text-sm">
              <thead className="text-muted-foreground">
                <tr className="border-b">
                  <th className="p-3">زمان</th>
                  <th className="p-3">مراجع</th>
                  <th className="p-3">نوع</th>
                  <th className="p-3">وضعیت</th>
                  <th className="p-3">پرداخت</th>
                  <th className="p-3">عملیات</th>
                </tr>
              </thead>
              <tbody>
                {(calendarAppointments || []).map((item: any) => {
                  const patient = patientById.get(item.user_id);
                  return (
                    <tr key={item.id} className="border-b border-border/60 align-top">
                      <td className="p-3">{formatPersianDate(item.start_at)}</td>
                      <td className="p-3 font-semibold">{patient?.full_name || "بدون نام"}<br /><span className="text-xs text-muted-foreground">{patient?.phone || "بدون تلفن"}</span></td>
                      <td className="p-3">{item.consultation_type}</td>
                      <td className="p-3"><Badge variant={statusVariant(item.status)}>{statusLabel[item.status] || item.status}</Badge></td>
                      <td className="p-3"><Badge variant={item.is_paid ? "mint" : "warning"}>{item.is_paid ? "پرداخت شده" : "پرداخت نشده"}</Badge><br /><span className="mt-1 inline-block text-xs text-muted-foreground">{formatConsultationFee(item.fee_amount, item.fee_currency)}</span></td>
                      <td className="p-3"><Button asChild size="sm" variant="soft"><Link href={`/doctor/patients/${item.user_id}`}>پرونده بیمار</Link></Button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {!calendarAppointments?.length ? <p className="p-4 text-sm text-muted-foreground">در این بازه زمانی جلسه‌ای ثبت نشده است.</p> : null}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="glass-card">
          <CardContent className="p-5">
            <h2 className="mb-4 text-xl font-black">درخواست‌هایی که باید ببینید</h2>
            <div className="space-y-3">
              {pending.map((item: any) => {
                const patient = patientById.get(item.user_id);
                return (
                  <div key={item.id} className="rounded-3xl bg-white/70 p-4 dark:bg-white/5">
                    <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                      <div>
                        <p className="font-bold">{patient?.full_name || "مراجع"}</p>
                        <p className="text-sm text-muted-foreground">{formatPersianDate(item.start_at)} · {item.consultation_type} · {formatConsultationFee(item.fee_amount, item.fee_currency)}</p>
                      </div>
                      <Button asChild size="sm" variant="soft"><Link href={`/doctor/patients/${item.user_id}`}>مشاهده پرونده</Link></Button>
                    </div>
                    <AppointmentStatusForm appointmentId={item.id} status={item.status} meetingUrl={item.meeting_url} isPaid={item.is_paid} />
                  </div>
                );
              })}
              {!pending.length ? <p className="text-sm text-muted-foreground">درخواست pending ندارید.</p> : null}
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-5">
            <h2 className="mb-4 text-xl font-black">جلسات دیده‌شده یا زمان‌گذشته</h2>
            <div className="space-y-3">
              {past.slice(0, 10).map((item: any) => {
                const patient = patientById.get(item.user_id);
                return (
                  <div key={item.id} className="rounded-3xl bg-white/70 p-4 dark:bg-white/5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-bold">{patient?.full_name || "مراجع"}</p>
                        <p className="text-sm text-muted-foreground">{formatPersianDate(item.start_at)}</p>
                      </div>
                      <Badge variant={statusVariant(item.status)}>{statusLabel[item.status] || item.status}</Badge>
                    </div>
                    <div className="mt-3"><Button asChild size="sm" variant="outline"><Link href={`/doctor/patients/${item.user_id}`}>نتایج تست و یادداشت‌ها</Link></Button></div>
                  </div>
                );
              })}
              {!past.length ? <p className="text-sm text-muted-foreground">هنوز جلسه گذشته‌ای ثبت نشده است.</p> : null}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
