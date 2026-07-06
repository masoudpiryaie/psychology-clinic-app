import Link from "next/link";
import { Metadata } from "next";
import { CalendarDays, Clock3, FileText, UsersRound } from "lucide-react";
import { requireRole } from "@/lib/staff-auth";
import { CalendarView, getCalendarRange, toDateInputValue } from "@/lib/date-range";
import { formatPersianDate } from "@/lib/utils";
import { formatConsultationFee } from "@/config/clinic";
import { AppointmentStatusForm } from "@/components/staff/appointment-status-form";
import { CalendarViewSwitcher } from "@/components/staff/calendar-view-switcher";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = { title: "داشبورد منشی / ادمین" };

type Props = { searchParams: Promise<{ view?: string; date?: string }> };

const statusLabel: Record<string, string> = {
  pending: "درخواست وقت",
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

export default async function AdminDashboardPage({ searchParams }: Props) {
  const params = await searchParams;
  const view = ["day", "week", "month"].includes(params.view || "") ? (params.view as CalendarView) : "day";
  const date = params.date || toDateInputValue();
  const { start, end } = getCalendarRange(view, date);

  const { supabase, profile } = await requireRole(["admin"]);

  const [{ data: appointments }, { data: calendarAppointments }, { data: doctors }, { data: tests }, { data: posts }] = await Promise.all([
    supabase.from("appointments").select("*").order("start_at", { ascending: false }).limit(120),
    supabase
      .from("appointments")
      .select("*")
      .gte("start_at", start.toISOString())
      .lt("start_at", end.toISOString())
      .order("start_at", { ascending: true }),
    supabase.from("doctors").select("id, name, title").order("name"),
    supabase.from("psychological_tests").select("id, title, is_active").order("created_at", { ascending: false }).limit(20),
    supabase.from("blog_posts").select("id, title, is_published, created_at").order("created_at", { ascending: false }).limit(8)
  ]);

  const allAppointments = [...(appointments || []), ...(calendarAppointments || [])];
  const patientIds = Array.from(new Set(allAppointments.map((item: any) => item.user_id)));
  const { data: patientProfiles } = patientIds.length
    ? await supabase.from("profiles").select("id, full_name, phone, avatar_url").in("id", patientIds)
    : { data: [] as any[] };

  const patientById = new Map((patientProfiles || []).map((p: any) => [p.id, p]));
  const doctorById = new Map((doctors || []).map((d: any) => [d.id, d]));
  const pending = (appointments || []).filter((item: any) => item.status === "pending");
  const confirmed = (appointments || []).filter((item: any) => item.status === "confirmed");
  const uniquePatients = new Set((appointments || []).map((item: any) => item.user_id)).size;

  return (
    <div className="space-y-6">
      <div className="rounded-[2rem] glass-card p-6 md:p-8">
        <Badge variant="lavender">داشبورد منشی / ادمین</Badge>
        <h1 className="mt-4 text-3xl font-black">سلام {profile.full_name || "ادمین"}</h1>
        <p className="mt-3 text-sm leading-7 text-muted-foreground">
          اینجا می‌توانید درخواست‌های رزرو، برنامه دکتر، پیام‌های مراجع، بلاگ و تست‌ها را مدیریت کنید.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button asChild><Link href="/admin/blog/new">نوشتن پست جدید</Link></Button>
          <Button asChild variant="secondary"><Link href="/admin/tests">مدیریت تست‌ها</Link></Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card className="glass-card"><CardContent className="p-5"><UsersRound className="mb-4 h-7 w-7 text-primary" /><p className="text-sm text-muted-foreground">مراجع‌ها</p><p className="text-3xl font-black">{uniquePatients}</p></CardContent></Card>
        <Card className="glass-card"><CardContent className="p-5"><Clock3 className="mb-4 h-7 w-7 text-primary" /><p className="text-sm text-muted-foreground">درخواست وقت</p><p className="text-3xl font-black">{pending.length}</p></CardContent></Card>
        <Card className="glass-card"><CardContent className="p-5"><CalendarDays className="mb-4 h-7 w-7 text-primary" /><p className="text-sm text-muted-foreground">تأیید شده</p><p className="text-3xl font-black">{confirmed.length}</p></CardContent></Card>
        <Card className="glass-card"><CardContent className="p-5"><FileText className="mb-4 h-7 w-7 text-primary" /><p className="text-sm text-muted-foreground">تست‌ها</p><p className="text-3xl font-black">{tests?.length || 0}</p></CardContent></Card>
      </div>

      <Card className="glass-card">
        <CardContent className="p-5">
          <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <h2 className="text-xl font-black">برنامه {view === "day" ? "روزانه" : view === "week" ? "هفتگی" : "ماهیانه"}</h2>
            <CalendarViewSwitcher basePath="/admin" view={view} date={date} />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-right text-sm">
              <thead className="text-muted-foreground">
                <tr className="border-b">
                  <th className="p-3">زمان</th>
                  <th className="p-3">مراجع</th>
                  <th className="p-3">دکتر</th>
                  <th className="p-3">نوع</th>
                  <th className="p-3">وضعیت</th>
                  <th className="p-3">پرداخت</th>
                  <th className="p-3">پرونده</th>
                </tr>
              </thead>
              <tbody>
                {(calendarAppointments || []).map((item: any) => {
                  const patient = patientById.get(item.user_id);
                  const doctor = doctorById.get(item.doctor_id);
                  return (
                    <tr key={item.id} className="border-b border-border/60 align-top">
                      <td className="p-3">{formatPersianDate(item.start_at)}</td>
                      <td className="p-3 font-semibold">{patient?.full_name || "بدون نام"}<br /><span className="text-xs text-muted-foreground">{patient?.phone || "بدون تلفن"}</span></td>
                      <td className="p-3">{doctor?.name || "-"}</td>
                      <td className="p-3">{item.consultation_type}</td>
                      <td className="p-3"><Badge variant={statusVariant(item.status)}>{statusLabel[item.status] || item.status}</Badge></td>
                      <td className="p-3"><Badge variant={item.is_paid ? "mint" : "warning"}>{item.is_paid ? "پرداخت شده" : "پرداخت نشده"}</Badge><br /><span className="mt-1 inline-block text-xs text-muted-foreground">{formatConsultationFee(item.fee_amount, item.fee_currency)}</span></td>
                      <td className="p-3"><Button asChild size="sm" variant="soft"><Link href={`/admin/patients/${item.user_id}`}>مشاهده</Link></Button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {!calendarAppointments?.length ? <p className="p-4 text-sm text-muted-foreground">در این بازه زمانی جلسه‌ای ثبت نشده است.</p> : null}
          </div>
        </CardContent>
      </Card>

      <Card className="glass-card">
        <CardContent className="p-5">
          <h2 className="mb-4 text-xl font-black">درخواست‌های وقت که باید تأیید شوند</h2>
          <div className="grid gap-4 lg:grid-cols-2">
            {pending.map((item: any) => {
              const patient = patientById.get(item.user_id);
              const doctor = doctorById.get(item.doctor_id);
              return (
                <div key={item.id} className="rounded-3xl bg-white/70 p-4 dark:bg-white/5">
                  <div className="mb-3 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="font-bold">{patient?.full_name || "مراجع"}</p>
                      <p className="text-sm text-muted-foreground">{formatPersianDate(item.start_at)} · {doctor?.name || "دکتر"} · {formatConsultationFee(item.fee_amount, item.fee_currency)}</p>
                    </div>
                    <Button asChild size="sm" variant="soft"><Link href={`/admin/patients/${item.user_id}`}>پرونده</Link></Button>
                  </div>
                  <AppointmentStatusForm appointmentId={item.id} status={item.status} meetingUrl={item.meeting_url} isPaid={item.is_paid} />
                </div>
              );
            })}
            {!pending.length ? <p className="text-sm text-muted-foreground">درخواست جدیدی وجود ندارد.</p> : null}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="glass-card">
          <CardContent className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-black">آخرین پست‌ها</h2>
              <Button asChild size="sm" variant="outline"><Link href="/admin/blog/new">پست جدید</Link></Button>
            </div>
            <div className="space-y-3">
              {(posts || []).map((post: any) => (
                <div key={post.id} className="flex items-center justify-between rounded-2xl bg-white/70 p-4 dark:bg-white/5">
                  <p className="font-semibold">{post.title}</p>
                  <Badge variant={post.is_published ? "mint" : "outline"}>{post.is_published ? "منتشر شده" : "پیش‌نویس"}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-black">تست‌ها</h2>
              <Button asChild size="sm" variant="outline"><Link href="/admin/tests/new">تست جدید</Link></Button>
            </div>
            <div className="space-y-3">
              {(tests || []).map((test: any) => (
                <div key={test.id} className="flex items-center justify-between rounded-2xl bg-white/70 p-4 dark:bg-white/5">
                  <p className="font-semibold">{test.title}</p>
                  <Button asChild size="sm" variant="soft"><Link href={`/admin/tests/${test.id}/edit`}>ویرایش</Link></Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
