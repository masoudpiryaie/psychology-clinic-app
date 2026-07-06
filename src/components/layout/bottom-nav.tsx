"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarPlus, Home, LayoutDashboard, UserRound, ClipboardList } from "lucide-react";
import { cn } from "@/lib/utils";

type BottomNavProps = {
  dashboardHref?: string | null;
};

export function BottomNav({ dashboardHref }: BottomNavProps) {
  const pathname = usePathname();
  const items = [
    { href: "/", label: "خانه", icon: Home },
    { href: "/book", label: "رزرو", icon: CalendarPlus },
    { href: "/tests", label: "تست‌ها", icon: ClipboardList },
    { href: "/profile", label: "پروفایل", icon: UserRound },
    ...(dashboardHref ? [{ href: dashboardHref, label: "داشبورد", icon: LayoutDashboard }] : [])
  ];

  return (
    <nav className="fixed inset-x-3 bottom-3 z-50 rounded-[1.75rem] border border-white/70 bg-white/90 p-2 shadow-glass backdrop-blur-2xl md:hidden dark:border-white/10 dark:bg-slate-900/90">
      <div className={cn("grid gap-1", dashboardHref ? "grid-cols-5" : "grid-cols-4")}>
        {items.map((item) => {
          const Icon = item.icon;
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-h-14 flex-col items-center justify-center rounded-2xl text-[11px] font-medium text-muted-foreground transition-all",
                active && "bg-primary/10 text-primary"
              )}
            >
              <Icon className="mb-1 h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
