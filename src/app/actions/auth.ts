"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { loginSchema, profileSchema, signupSchema } from "@/lib/validations";

export type ActionState = { error?: string; success?: string };

export async function signInAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password")
  });

  if (!parsed.success) return { error: parsed.error.errors[0]?.message || "اطلاعات ورود درست نیست" };

  const safeNext = formData.get("next")?.toString().startsWith("/") ? formData.get("next")!.toString() : "/profile";

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: "ایمیل یا رمز عبور درست نیست" };

  revalidatePath("/", "layout");
  redirect(safeNext);
}

export async function signUpAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = signupSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    fullName: formData.get("fullName"),
    phone: formData.get("phone")
  });

  if (!parsed.success) return { error: parsed.error.errors[0]?.message || "اطلاعات ثبت‌نام کامل نیست" };

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        full_name: parsed.data.fullName,
        phone: parsed.data.phone
      }
    }
  });

  if (error) return { error: error.message };
  return { success: "ثبت‌نام انجام شد. اگر تأیید ایمیل فعال باشد، ایمیل خود را چک کنید." };
}


export async function signInWithGoogleAction(formData: FormData) {
  const headersList = await headers();
  const origin = headersList.get("origin") || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const next = formData.get("next")?.toString() || "/profile";
  const safeNext = next.startsWith("/") ? next : "/profile";

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(safeNext)}`,
      queryParams: {
        access_type: "offline",
        prompt: "consent"
      }
    }
  });

  if (error || !data.url) {
    redirect("/auth/login?error=google");
  }

  redirect(data.url);
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}

export async function updateProfileAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = profileSchema.safeParse({
    fullName: formData.get("fullName"),
    phone: formData.get("phone"),
    avatarUrl: formData.get("avatarUrl")
  });

  if (!parsed.success) return { error: "اطلاعات پروفایل معتبر نیست" };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "ابتدا وارد حساب شوید" };

  const { error } = await supabase.from("profiles").upsert({
    id: user.id,
    full_name: parsed.data.fullName,
    phone: parsed.data.phone || null,
    avatar_url: parsed.data.avatarUrl || null,
    updated_at: new Date().toISOString()
  });

  if (error) return { error: error.message };
  revalidatePath("/profile");
  return { success: "پروفایل به‌روزرسانی شد" };
}
