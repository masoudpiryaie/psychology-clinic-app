"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { appointmentSchema } from "@/lib/validations";
import { appointmentEmailHtml, sendEmail } from "@/lib/email";
import { formatPersianDate } from "@/lib/utils";
import { clinicConfig } from "@/config/clinic";

export type AppointmentState = { error?: string; success?: string };

export async function createAppointmentAction(_: AppointmentState, formData: FormData): Promise<AppointmentState> {
  const parsed = appointmentSchema.safeParse({
    doctorId: formData.get("doctorId"),
    date: formData.get("date"),
    time: formData.get("time"),
    consultationType: formData.get("consultationType"),
    notes: formData.get("notes")
  });

  if (!parsed.success) return { error: "لطفاً تاریخ، ساعت و نوع مشاوره را درست انتخاب کنید" };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "برای رزرو باید وارد حساب شوید" };

  const { data: doctor } = await supabase
    .from("doctors")
    .select("consultation_fee_amount, consultation_fee_currency, consultation_duration_minutes")
    .eq("id", parsed.data.doctorId)
    .maybeSingle();

  const durationMinutes = doctor?.consultation_duration_minutes || clinicConfig.booking.defaultDurationMinutes;
  const startAt = new Date(`${parsed.data.date}T${parsed.data.time}:00`).toISOString();
  const endAt = new Date(new Date(startAt).getTime() + durationMinutes * 60 * 1000).toISOString();

  const { data: appointment, error } = await supabase
    .from("appointments")
    .insert({
      user_id: user.id,
      doctor_id: parsed.data.doctorId,
      start_at: startAt,
      end_at: endAt,
      consultation_type: parsed.data.consultationType,
      status: "pending",
      notes: parsed.data.notes || null,
      fee_amount: doctor?.consultation_fee_amount || clinicConfig.booking.defaultFeeAmount,
      fee_currency: doctor?.consultation_fee_currency || clinicConfig.booking.defaultFeeCurrency,
      is_paid: false
    })
    .select("id")
    .single();

  if (error) return { error: error.message };

  await supabase.from("notifications").insert({
    user_id: user.id,
    title: "رزرو ثبت شد",
    body: "درخواست جلسه شما ثبت شد و در انتظار تأیید است.",
    event_type: "appointment_created",
    related_id: appointment.id
  });

  await sendEmail({
    to: user.email,
    subject: "درخواست رزرو شما ثبت شد",
    html: appointmentEmailHtml({ name: user.user_metadata?.full_name, date: formatPersianDate(startAt) })
  });

  revalidatePath("/book");
  revalidatePath("/dashboard");
  revalidatePath("/profile");
  return { success: "رزرو شما ثبت شد و در انتظار تأیید است" };
}
