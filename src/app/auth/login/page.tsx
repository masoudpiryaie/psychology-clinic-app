import { Metadata } from "next";
import { AuthForm } from "@/components/features/auth-form";

export const metadata: Metadata = { title: "ورود" };

type Props = { searchParams: Promise<{ next?: string }> };

export default async function LoginPage({ searchParams }: Props) {
  const params = await searchParams;
  const next = params.next?.startsWith("/") ? params.next : "/profile";
  return <AuthForm mode="login" next={next} />;
}
