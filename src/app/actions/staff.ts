"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  adminTestSchema,
  appointmentStatusSchema,
  patientMessageSchema,
  patientNoteSchema
} from "@/lib/validations";

export type StaffActionState = { error?: string; success?: string };

type StaffRole = "admin" | "doctor";

async function getCurrentStaff(allowed: StaffRole[] = ["admin", "doctor"]) {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) return { supabase, user: null, profile: null, error: "ابتدا وارد حساب شوید" };

  const { data: profile } = await supabase.from("profiles").select("id, role, full_name").eq("id", user.id).maybeSingle();
  if (!profile || !allowed.includes(profile.role as StaffRole)) {
    return { supabase, user, profile, error: "شما به این بخش دسترسی ندارید" };
  }

  return { supabase, user, profile, error: null };
}

export async function updateAppointmentStatusAction(_: StaffActionState, formData: FormData): Promise<StaffActionState> {
  const parsed = appointmentStatusSchema.safeParse({
    appointmentId: formData.get("appointmentId"),
    status: formData.get("status"),
    meetingUrl: formData.get("meetingUrl"),
    isPaid: formData.get("isPaid") === "on"
  });

  if (!parsed.success) return { error: "اطلاعات وضعیت جلسه معتبر نیست" };

  const { supabase, error: staffError } = await getCurrentStaff();
  if (staffError) return { error: staffError };

  const { data: appointment, error } = await supabase
    .from("appointments")
    .update({
      status: parsed.data.status,
      meeting_url: parsed.data.meetingUrl || null,
      is_paid: parsed.data.isPaid,
      paid_at: parsed.data.isPaid ? new Date().toISOString() : null,
      updated_at: new Date().toISOString()
    })
    .eq("id", parsed.data.appointmentId)
    .select("id, user_id, status")
    .single();

  if (error) return { error: error.message };

  if (parsed.data.status === "confirmed") {
    await supabase.from("notifications").insert({
      user_id: appointment.user_id,
      title: "رزرو شما تأیید شد",
      body: "زمان جلسه شما توسط کلینیک تأیید شد. لطفاً داشبورد خود را چک کنید.",
      event_type: "appointment_confirmed",
      related_id: appointment.id
    });
  }

  revalidatePath("/admin");
  revalidatePath("/doctor/dashboard");
  revalidatePath("/dashboard");
  revalidatePath("/profile");
  return { success: "وضعیت جلسه به‌روزرسانی شد" };
}

export async function createPatientNoteAction(_: StaffActionState, formData: FormData): Promise<StaffActionState> {
  const parsed = patientNoteSchema.safeParse({
    userId: formData.get("userId"),
    appointmentId: formData.get("appointmentId") || "",
    title: formData.get("title"),
    body: formData.get("body"),
    visibleToPatient: formData.get("visibleToPatient") === "on"
  });

  if (!parsed.success) return { error: parsed.error.errors[0]?.message || "یادداشت معتبر نیست" };

  const { supabase, user, error: staffError } = await getCurrentStaff();
  if (staffError || !user) return { error: staffError || "ابتدا وارد حساب شوید" };

  const { error } = await supabase.from("patient_notes").insert({
    user_id: parsed.data.userId,
    author_id: user.id,
    appointment_id: parsed.data.appointmentId || null,
    title: parsed.data.title,
    body: parsed.data.body,
    visible_to_patient: parsed.data.visibleToPatient
  });

  if (error) return { error: error.message };

  if (parsed.data.visibleToPatient) {
    await supabase.from("notifications").insert({
      user_id: parsed.data.userId,
      title: "یادداشت جدید در حساب شما",
      body: "یک یادداشت جدید از طرف کلینیک/درمانگر در حساب شما ثبت شد.",
      event_type: "system"
    });
  }

  revalidatePath(`/doctor/patients/${parsed.data.userId}`);
  revalidatePath(`/admin/patients/${parsed.data.userId}`);
  revalidatePath("/dashboard");
  revalidatePath("/profile");
  return { success: "یادداشت ذخیره شد" };
}

export async function sendPatientMessageAction(_: StaffActionState, formData: FormData): Promise<StaffActionState> {
  const parsed = patientMessageSchema.safeParse({
    userId: formData.get("userId"),
    title: formData.get("title"),
    body: formData.get("body")
  });

  if (!parsed.success) return { error: "متن پیام معتبر نیست" };

  const { supabase, error: staffError } = await getCurrentStaff(["admin"]);
  if (staffError) return { error: staffError };

  const { error } = await supabase.from("notifications").insert({
    user_id: parsed.data.userId,
    title: parsed.data.title,
    body: parsed.data.body,
    event_type: "system"
  });

  if (error) return { error: error.message };

  revalidatePath(`/admin/patients/${parsed.data.userId}`);
  revalidatePath("/dashboard");
  revalidatePath("/profile");
  return { success: "پیام برای مراجع ارسال شد" };
}

function parseThresholds(value: string) {
  const parsed = JSON.parse(value);
  if (!Array.isArray(parsed)) throw new Error("thresholds باید آرایه JSON باشد");
  return parsed;
}

function parseQuestions(value: string) {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, index) => ({ question: line, sort_order: index + 1 }));
}

export async function createPsychologicalTestAction(_: StaffActionState, formData: FormData): Promise<StaffActionState> {
  const parsed = adminTestSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    disclaimer: formData.get("disclaimer"),
    estimatedMinutes: formData.get("estimatedMinutes"),
    thresholds: formData.get("thresholds"),
    questions: formData.get("questions"),
    isActive: formData.get("isActive") === "on"
  });

  if (!parsed.success) return { error: parsed.error.errors[0]?.message || "اطلاعات تست معتبر نیست" };

  const { supabase, error: staffError } = await getCurrentStaff(["admin"]);
  if (staffError) return { error: staffError };

  let thresholds: unknown;
  try {
    thresholds = parseThresholds(parsed.data.thresholds);
  } catch {
    return { error: "فرمت آستانه‌ها باید JSON معتبر باشد" };
  }

  const questions = parseQuestions(parsed.data.questions);
  if (!questions.length) return { error: "حداقل یک سوال وارد کنید" };

  const { data: test, error } = await supabase
    .from("psychological_tests")
    .insert({
      title: parsed.data.title,
      slug: parsed.data.slug,
      description: parsed.data.description,
      disclaimer: parsed.data.disclaimer || null,
      estimated_minutes: parsed.data.estimatedMinutes,
      thresholds,
      is_active: parsed.data.isActive
    })
    .select("id")
    .single();

  if (error || !test) return { error: error?.message || "تست ساخته نشد" };

  const { data: insertedQuestions, error: questionError } = await supabase
    .from("test_questions")
    .insert(questions.map((q) => ({ ...q, test_id: test.id })))
    .select("id");

  if (questionError || !insertedQuestions) return { error: questionError?.message || "سوال‌ها ذخیره نشدند" };

  const answers = insertedQuestions.flatMap((question) => [
    { question_id: question.id, label: "اصلاً یا خیلی کم", score: 0, sort_order: 1 },
    { question_id: question.id, label: "گاهی", score: 1, sort_order: 2 },
    { question_id: question.id, label: "زیاد", score: 2, sort_order: 3 },
    { question_id: question.id, label: "تقریباً همیشه", score: 3, sort_order: 4 }
  ]);

  const { error: answerError } = await supabase.from("test_answers").insert(answers);
  if (answerError) return { error: answerError.message };

  revalidatePath("/tests");
  revalidatePath("/admin/tests");
  return { success: "تست جدید ساخته شد" };
}

export async function updatePsychologicalTestAction(_: StaffActionState, formData: FormData): Promise<StaffActionState> {
  const testId = formData.get("testId")?.toString();
  if (!testId) return { error: "شناسه تست پیدا نشد" };

  const parsed = adminTestSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    disclaimer: formData.get("disclaimer"),
    estimatedMinutes: formData.get("estimatedMinutes"),
    thresholds: formData.get("thresholds"),
    questions: formData.get("questions"),
    isActive: formData.get("isActive") === "on"
  });

  if (!parsed.success) return { error: parsed.error.errors[0]?.message || "اطلاعات تست معتبر نیست" };

  const { supabase, error: staffError } = await getCurrentStaff(["admin"]);
  if (staffError) return { error: staffError };

  let thresholds: unknown;
  try {
    thresholds = parseThresholds(parsed.data.thresholds);
  } catch {
    return { error: "فرمت آستانه‌ها باید JSON معتبر باشد" };
  }

  const questions = parseQuestions(parsed.data.questions);
  if (!questions.length) return { error: "حداقل یک سوال وارد کنید" };

  const { error } = await supabase
    .from("psychological_tests")
    .update({
      title: parsed.data.title,
      slug: parsed.data.slug,
      description: parsed.data.description,
      disclaimer: parsed.data.disclaimer || null,
      estimated_minutes: parsed.data.estimatedMinutes,
      thresholds,
      is_active: parsed.data.isActive,
      updated_at: new Date().toISOString()
    })
    .eq("id", testId);

  if (error) return { error: error.message };

  const { data: oldQuestions } = await supabase.from("test_questions").select("id").eq("test_id", testId);
  if (oldQuestions?.length) {
    await supabase.from("test_questions").delete().in("id", oldQuestions.map((q) => q.id));
  }

  const { data: insertedQuestions, error: questionError } = await supabase
    .from("test_questions")
    .insert(questions.map((q) => ({ ...q, test_id: testId })))
    .select("id");

  if (questionError || !insertedQuestions) return { error: questionError?.message || "سوال‌ها ذخیره نشدند" };

  const answers = insertedQuestions.flatMap((question) => [
    { question_id: question.id, label: "اصلاً یا خیلی کم", score: 0, sort_order: 1 },
    { question_id: question.id, label: "گاهی", score: 1, sort_order: 2 },
    { question_id: question.id, label: "زیاد", score: 2, sort_order: 3 },
    { question_id: question.id, label: "تقریباً همیشه", score: 3, sort_order: 4 }
  ]);

  const { error: answerError } = await supabase.from("test_answers").insert(answers);
  if (answerError) return { error: answerError.message };

  revalidatePath("/tests");
  revalidatePath("/admin/tests");
  revalidatePath(`/admin/tests/${testId}/edit`);
  return { success: "تست به‌روزرسانی شد" };
}
