import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("ایمیل معتبر نیست"),
  password: z.string().min(6, "رمز عبور حداقل ۶ کاراکتر باشد")
});

export const signupSchema = loginSchema.extend({
  fullName: z.string().min(2, "نام کامل را وارد کنید"),
  phone: z.string().optional()
});

export const profileSchema = z.object({
  fullName: z.string().min(2),
  phone: z.string().optional(),
  avatarUrl: z.string().url().optional().or(z.literal(""))
});

export const appointmentSchema = z.object({
  doctorId: z.string().uuid(),
  date: z.string().min(8),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  consultationType: z.enum(["whatsapp", "google_meet", "bale"]),
  notes: z.string().max(600).optional()
});

export const blogPostSchema = z.object({
  title: z.string().min(3),
  slug: z.string().min(3).regex(/^[a-z0-9-]+$/),
  excerpt: z.string().min(10),
  content: z.string().min(20),
  categoryId: z.string().uuid(),
  isPublished: z.boolean().default(false)
});

export const appointmentStatusSchema = z.object({
  appointmentId: z.string().uuid(),
  status: z.enum(["pending", "confirmed", "cancelled", "completed"]),
  meetingUrl: z.string().url().optional().or(z.literal("")),
  isPaid: z.boolean().default(false)
});

export const patientNoteSchema = z.object({
  userId: z.string().uuid(),
  appointmentId: z.string().uuid().optional().or(z.literal("")),
  title: z.string().min(2).max(120),
  body: z.string().min(5).max(2000),
  visibleToPatient: z.boolean().default(true)
});

export const patientMessageSchema = z.object({
  userId: z.string().uuid(),
  title: z.string().min(2).max(120),
  body: z.string().min(5).max(1000)
});

export const adminTestSchema = z.object({
  title: z.string().min(3),
  slug: z.string().min(3).regex(/^[a-z0-9-]+$/),
  description: z.string().min(10),
  disclaimer: z.string().optional(),
  estimatedMinutes: z.coerce.number().int().min(1).max(60),
  thresholds: z.string().min(10),
  questions: z.string().min(10),
  isActive: z.boolean().default(true)
});
