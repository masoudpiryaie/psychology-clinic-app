import { Metadata } from "next";
import { redirect } from "next/navigation";
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  LinkIcon,
  UserRound,
} from "lucide-react";

// import { updateAppointmentStatusAction } from "@/app/actions/appointments";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";
import { formatPersianDate } from "@/lib/utils";
import { updateAppointmentStatusAction } from "@/app/actions/staff";

export const metadata: Metadata = { title: "رزروهای دکتر" };

const statusLabels: Record<string, string> = {
  pending: "در انتظار",
  confirmed: "تأیید شده",
  cancelled: "لغو شده",
  completed: "انجام شده",
};

const consultationLabels: Record<string, string> = {
  whatsapp: "WhatsApp",
  google_meet: "Google Meet",
  bale: "Bale",
};

function statusVariant(status: string) {
  if (status === "confirmed") return "mint" as const;
  if (status === "completed") return "lavender" as const;
  if (status === "cancelled") return "outline" as const;
  return "warning" as const;
}

export default async function DoctorAppointmentsPage() {
  const supabase = await createClient();
  async function handleUpdateAppointmentStatus(formData: FormData) {
    "use server";

    await updateAppointmentStatusAction(
      {} as Parameters<typeof updateAppointmentStatusAction>[0],
      formData,
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login?next=/doctor/appointments");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile || !["doctor", "admin"].includes(profile.role)) {
    redirect("/dashboard");
  }

  const { data: appointments, error } = await supabase
    .from("appointments")
    .select(
      "id, user_id, start_at, end_at, consultation_type, status, notes, meeting_url, created_at, doctors(name, slug)",
    )
    .order("start_at", { ascending: false });

  const patientIds = Array.from(
    new Set((appointments || []).map((item) => item.user_id).filter(Boolean)),
  );

  const { data: patients } = patientIds.length
    ? await supabase
        .from("profiles")
        .select("id, full_name, phone, avatar_url")
        .in("id", patientIds)
    : { data: [] };

  const patientMap = new Map(
    (patients || []).map((patient) => [patient.id, patient]),
  );

  const pendingCount = (appointments || []).filter(
    (item) => item.status === "pending",
  ).length;
  const confirmedCount = (appointments || []).filter(
    (item) => item.status === "confirmed",
  ).length;

  return (
    <div className="space-y-6">
      <div className="rounded-[2rem] glass-card p-6 md:p-8">
        <Badge variant="mint">
          <CalendarDays className="ml-1 h-3 w-3" /> پنل دکتر
        </Badge>
        <h1 className="mt-4 text-3xl font-black">رزروهای جلسات</h1>
        <p className="mt-3 text-sm leading-7 text-muted-foreground">
          اینجا دکتر یا ادمین می‌تواند رزروهای کاربران را ببیند، وضعیت را تغییر
          دهد و لینک جلسه را ثبت کند.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="glass-card">
          <CardContent className="p-5">
            <Clock3 className="mb-4 h-7 w-7 text-primary" />
            <p className="text-sm text-muted-foreground">در انتظار</p>
            <p className="text-3xl font-black">{pendingCount}</p>
          </CardContent>
        </Card>
        <Card className="glass-card">
          <CardContent className="p-5">
            <CheckCircle2 className="mb-4 h-7 w-7 text-primary" />
            <p className="text-sm text-muted-foreground">تأیید شده</p>
            <p className="text-3xl font-black">{confirmedCount}</p>
          </CardContent>
        </Card>
        <Card className="glass-card">
          <CardContent className="p-5">
            <CalendarDays className="mb-4 h-7 w-7 text-primary" />
            <p className="text-sm text-muted-foreground">کل رزروها</p>
            <p className="text-3xl font-black">{appointments?.length || 0}</p>
          </CardContent>
        </Card>
      </div>

      {error ? (
        <Card className="glass-card">
          <CardContent className="p-5 text-sm text-rose-600">
            {error.message}
          </CardContent>
        </Card>
      ) : null}

      <div className="space-y-4">
        {(appointments || []).map((appointment) => {
          const patient = patientMap.get(appointment.user_id);

          return (
            <Card key={appointment.id} className="glass-card overflow-hidden">
              <CardContent className="p-5">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={statusVariant(appointment.status)}>
                        {statusLabels[appointment.status] || appointment.status}
                      </Badge>
                      <Badge variant="outline">
                        {consultationLabels[appointment.consultation_type] ||
                          appointment.consultation_type}
                      </Badge>
                    </div>

                    <div>
                      <h2 className="text-xl font-black">
                        {patient?.full_name || "کاربر بدون نام"}
                      </h2>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {formatPersianDate(appointment.start_at)} تا{" "}
                        {formatPersianDate(appointment.end_at)}
                      </p>
                    </div>

                    <div className="grid gap-2 text-sm text-muted-foreground md:grid-cols-2">
                      <p className="flex items-center gap-2">
                        <UserRound className="h-4 w-4" /> تلفن:{" "}
                        {patient?.phone || "ثبت نشده"}
                      </p>
                      <p>
                        دکتر: {appointment.doctors?.[0]?.name ?? "بدون نام"}
                      </p>
                    </div>

                    {appointment.notes ? (
                      <div className="rounded-2xl bg-white/70 p-4 text-sm leading-7 text-muted-foreground dark:bg-white/5">
                        {appointment.notes}
                      </div>
                    ) : null}

                    {appointment.meeting_url ? (
                      <a
                        href={appointment.meeting_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 text-sm font-bold text-primary"
                      >
                        <LinkIcon className="h-4 w-4" /> لینک جلسه
                      </a>
                    ) : null}
                  </div>

                  <form
                    action={handleUpdateAppointmentStatus}
                    className="w-full space-y-3 rounded-3xl bg-white/70 p-4 dark:bg-white/5 md:max-w-sm"
                  >
                    <input
                      type="hidden"
                      name="appointmentId"
                      value={appointment.id}
                    />

                    <label
                      className="block text-sm font-bold"
                      htmlFor={`status-${appointment.id}`}
                    >
                      تغییر وضعیت
                    </label>
                    <select
                      id={`status-${appointment.id}`}
                      name="status"
                      defaultValue={appointment.status}
                      className="h-12 w-full rounded-2xl border border-border bg-white px-4 text-sm outline-none focus:ring-2 focus:ring-primary/20 dark:bg-white/10"
                    >
                      <option value="pending">در انتظار</option>
                      <option value="confirmed">تأیید شده</option>
                      <option value="cancelled">لغو شده</option>
                      <option value="completed">انجام شده</option>
                    </select>

                    <label
                      className="block text-sm font-bold"
                      htmlFor={`meeting-${appointment.id}`}
                    >
                      لینک جلسه، اختیاری
                    </label>
                    <input
                      id={`meeting-${appointment.id}`}
                      name="meetingUrl"
                      defaultValue={appointment.meeting_url || ""}
                      placeholder="Google Meet / WhatsApp / Bale link"
                      className="h-12 w-full rounded-2xl border border-border bg-white px-4 text-sm outline-none focus:ring-2 focus:ring-primary/20 dark:bg-white/10"
                    />

                    <Button type="submit" className="w-full">
                      ذخیره تغییرات
                    </Button>
                  </form>
                </div>
              </CardContent>
            </Card>
          );
        })}

        {!appointments?.length ? (
          <Card className="glass-card">
            <CardContent className="p-6 text-sm text-muted-foreground">
              هنوز هیچ رزروی برای نمایش وجود ندارد.
            </CardContent>
          </Card>
        ) : null}
      </div>
    </div>
  );
}
