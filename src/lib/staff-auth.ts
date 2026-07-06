import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function requireRole(roles: Array<"admin" | "doctor">) {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login");

  const { data: profile } = await supabase.from("profiles").select("id, full_name, role, avatar_url, phone").eq("id", user.id).maybeSingle();

  if (!profile || !roles.includes(profile.role as "admin" | "doctor")) {
    redirect("/dashboard");
  }

  return { supabase, user, profile };
}
