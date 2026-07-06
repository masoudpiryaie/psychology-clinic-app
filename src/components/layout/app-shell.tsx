import Link from "next/link";
import {
  Brain,
  CalendarPlus,
  ClipboardList,
  Home,
  LayoutDashboard,
  Menu,
  UserRound
} from "lucide-react";

import { BottomNav } from "@/components/layout/bottom-nav";
import { clinicConfig } from "@/config/clinic";
import { createClient } from "@/lib/supabase/server";

async function getDashboardHref() {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role === "doctor") return "/doctor/dashboard";
  if (profile?.role === "admin") return "/admin";
  return null;
}

export async function AppShell({ children }: { children: React.ReactNode }) {
  const dashboardHref = await getDashboardHref();
  const links = [
    { href: "/", label: "خانه", icon: Home },
    { href: "/book", label: "رزرو", icon: CalendarPlus },
    { href: "/tests", label: "تست‌ها", icon: ClipboardList },
    { href: "/profile", label: "پروفایل", icon: UserRound },
    ...(dashboardHref ? [{ href: dashboardHref, label: "داشبورد", icon: LayoutDashboard }] : [])
  ];

  return (
    <div className="min-h-screen safe-gradient">
      <header className="sticky top-0 z-40 border-b border-white/70 bg-background/85 backdrop-blur-2xl dark:border-white/10 dark:bg-slate-950/85">
        <div className="container flex h-16 items-center gap-3 md:h-20 md:gap-4">
          <details className="group relative md:hidden">
            <summary className="flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded-2xl bg-white/80 text-slate-700 shadow-soft transition hover:bg-white dark:bg-white/10 dark:text-slate-100 dark:hover:bg-white/15 [&::-webkit-details-marker]:hidden">
              <Menu className="h-5 w-5" />
              <span className="sr-only">باز کردن منو</span>
            </summary>

            <div className="absolute right-0 top-14 w-56 rounded-3xl border border-white/70 bg-white/95 p-2 shadow-glass backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/95">
              {links.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-semibold text-muted-foreground transition hover:bg-slate-100 hover:text-foreground dark:hover:bg-white/10"
                  >
                    <Icon className="h-4 w-4" />
                    {link.label}
                  </Link>
                );
              })}
            </div>
          </details>

          <nav className="hidden items-center gap-2 md:flex">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold text-muted-foreground transition hover:bg-white/75 hover:text-foreground dark:hover:bg-white/10"
                >
                  <Icon className="h-4 w-4" />
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <Link
            href="/"
            className="mr-auto flex min-w-0 items-center gap-2 rounded-3xl bg-white/70 px-2.5 py-2 font-bold shadow-soft transition hover:bg-white dark:bg-white/5 dark:hover:bg-white/10 md:gap-3 md:px-3"
            aria-label={`${clinicConfig.faName} home`}
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary md:h-11 md:w-11">
              <Brain className="h-5 w-5 md:h-6 md:w-6" />
            </span>
            <span className="max-w-[170px] truncate text-xs leading-5 text-slate-800 dark:text-slate-100 sm:max-w-none md:text-sm">
              {clinicConfig.faName}
            </span>
          </Link>
        </div>
      </header>

      <main className="container pb-28 pt-5 md:pb-12 md:pt-8">{children}</main>
      <BottomNav dashboardHref={dashboardHref} />
    </div>
  );
}
