import Link from "next/link";
import { Metadata } from "next";
import { ArrowRight, Bell, ClipboardList, StickyNote, UserRound } from "lucide-react";
import { requireRole } from "@/lib/staff-auth";
import { formatPersianDate } from "@/lib/utils";
import { formatConsultationFee } from "@/config/clinic";
import { AppointmentStatusForm } from "@/components/staff/appointment-status-form";
import { PatientMessageForm } from "@/components/staff/patient-message-form";
import { PatientNoteForm } from "@/components/staff/patient-note-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = { title: "پرونده مراجع" };

type Props = { params: Promise<{ id: string }> };

const statusLabel: Record<string, string> = {
  pending: "درخواست وقت",
  confirmed: "تأیید شده",
  cancelled: "لغو شده",
  completed: "انجام شده"
};

export default async function AdminPatientPage({ params }: Props) {
  const { id } = await params;
  const { supabase } = await requireRole(["admin"]);

  const [{ data: patient }, { data: appointments }, { data: results }, { data: notes }, { data: notifications }, { data: doctors }] = await Promise.all([
    supabase.from("profiles").select("id, full_name, phone, avatar_url, created_at").eq("id", id).maybeSingle(),
    supabase.from("appointments").select("*").eq("user_id", id).order("start_at", { ascending: false }),
    supabase.from("test_results").select("*, psychological_tests(title, slug)").eq("user_id", id).order("created_at", { ascending: false }),
    supabase.from("patient_notes").select("*").eq("user_id", id).order("created_at", { ascending: false }),
    supabase.from("notifications").select("*").eq("user_id", id).order("created_at", { ascending: false }).limit(10),
    supabase.from("doctors").select("id, name")
  ]);

  const doctorById = new Map((doctors || []).map((d: any) => [d.id, d]));
  const latestAppointment = appointments?.[0];

  return (
    <div className="space-y-6">
      <Button asChild variant="outline"><Link href="/admin"><ArrowRight className="h-4 w-4" /> برگشت به ادمین</Link></Button>

      <div className="rounded-[2rem] glass-card p-6 md:p-8">
        <Badge variant="lavender"><UserRound className="ml-1 h-3 w-3" /> پرونده مراجع</Badge>
        <h1 className="mt-4 text-3xl font-black">{patient?.full_name || "مراجع بدون نام"}</h1>
        <p className="mt-3 text-sm leading-7 text-muted-foreground">تلفن: {patient?.phone || "ثبت نشده"}</p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card className="glass-card"><CardContent className="p-5"><p className="text-sm text-muted-foreground">جلسات</p><p className="mt-2 text-3xl font-black">{appointments?.length || 0}</p></CardContent></Card>
        <Card className="glass-card"><CardContent className="p-5"><p className="text-sm text-muted-foreground">نتایج تست</p><p className="mt-2 text-3xl font-black">{results?.length || 0}</p></CardContent></Card>
        <Card className="glass-card"><CardContent className="p-5"><p className="text-sm text-muted-foreground">یادداشت‌ها</p><p className="mt-2 text-3xl font-black">{notes?.length || 0}</p></CardContent></Card>
        <Card className="glass-card"><CardContent className="p-5"><p className="text-sm text-muted-foreground">پیام‌ها</p><p className="mt-2 text-3xl font-black">{notifications?.length || 0}</p></CardContent></Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="glass-card">
          <CardContent className="p-5">
            <h2 className="mb-4 text-xl font-black">رزروها و وضعیت جلسات</h2>
            <div className="space-y-4">
              {(appointments || []).map((item: any) => {
                const doctor = doctorById.get(item.doctor_id);
                return (
                  <div key={item.id} className="rounded-3xl bg-white/70 p-4 dark:bg-white/5">
                    <div className="mb-3 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                      <div>
                        <p className="font-bold">{formatPersianDate(item.start_at)}</p>
                        <p className="text-sm text-muted-foreground">{doctor?.name || "دکتر"} · {item.consultation_type} · {formatConsultationFee(item.fee_amount, item.fee_currency)}</p>
                      </div>
                      <div className="flex flex-wrap gap-2"><Badge variant={item.status === "confirmed" ? "mint" : item.status === "completed" ? "lavender" : "warning"}>{statusLabel[item.status] || item.status}</Badge><Badge variant={item.is_paid ? "mint" : "warning"}>{item.is_paid ? "پرداخت شده" : "پرداخت نشده"}</Badge></div>
                    </div>
                    <AppointmentStatusForm appointmentId={item.id} status={item.status} meetingUrl={item.meeting_url} isPaid={item.is_paid} />
                  </div>
                );
              })}
              {!appointments?.length ? <p className="text-sm text-muted-foreground">این مراجع هنوز رزروی ندارد.</p> : null}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <PatientMessageForm userId={id} />
          <PatientNoteForm userId={id} appointmentId={latestAppointment?.id} />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="glass-card">
          <CardContent className="p-5">
            <h2 className="mb-4 flex items-center gap-2 text-xl font-black"><ClipboardList className="h-5 w-5 text-primary" /> نتایج تست‌ها</h2>
            <div className="space-y-3">
              {(results || []).map((item: any) => (
                <div key={item.id} className="rounded-3xl bg-white/70 p-4 dark:bg-white/5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-bold">{item.psychological_tests?.title || "تست"}</p>
                    <Badge variant="lavender">{item.severity}</Badge>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">امتیاز: {item.total_score} · {formatPersianDate(item.created_at)}</p>
                  <p className="mt-2 text-sm leading-7 text-muted-foreground">{item.interpretation}</p>
                </div>
              ))}
              {!results?.length ? <p className="text-sm text-muted-foreground">هنوز تستی انجام نشده است.</p> : null}
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card">
          <CardContent className="p-5">
            <h2 className="mb-4 flex items-center gap-2 text-xl font-black"><StickyNote className="h-5 w-5 text-primary" /> یادداشت‌ها</h2>
            <div className="space-y-3">
              {(notes || []).map((note: any) => (
                <div key={note.id} className="rounded-2xl bg-white/70 p-4 dark:bg-white/5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-bold">{note.title}</p>
                    <Badge variant={note.visible_to_patient ? "mint" : "outline"}>{note.visible_to_patient ? "قابل مشاهده برای مراجع" : "خصوصی"}</Badge>
                  </div>
                  <p className="mt-2 text-sm leading-7 text-muted-foreground">{note.body}</p>
                  <p className="mt-2 text-xs text-muted-foreground">{formatPersianDate(note.created_at)}</p>
                </div>
              ))}
              {!notes?.length ? <p className="text-sm text-muted-foreground">یادداشتی ثبت نشده است.</p> : null}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="glass-card">
        <CardContent className="p-5">
          <h2 className="mb-4 flex items-center gap-2 text-xl font-black"><Bell className="h-5 w-5 text-primary" /> پیام‌های ارسال‌شده به مراجع</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {(notifications || []).map((item: any) => (
              <div key={item.id} className="rounded-2xl bg-white/70 p-4 dark:bg-white/5">
                <p className="font-bold">{item.title}</p>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">{item.body}</p>
                <p className="mt-2 text-xs text-muted-foreground">{formatPersianDate(item.created_at)}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
