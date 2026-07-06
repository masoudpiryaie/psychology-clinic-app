import { Metadata } from "next";
import { AuthForm } from "@/components/features/auth-form";

export const metadata: Metadata = { title: "ثبت‌نام" };

export default function SignupPage() {
  return <AuthForm mode="signup" />;
}
