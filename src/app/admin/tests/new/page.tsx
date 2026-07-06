import Link from "next/link";
import { Metadata } from "next";
import { requireRole } from "@/lib/staff-auth";
import { TestForm } from "@/components/staff/test-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "ساخت تست جدید" };

export default async function NewTestPage() {
  await requireRole(["admin"]);

  return (
    <div className="space-y-6">
      <div className="rounded-[2rem] glass-card p-6 md:p-8">
        <Badge variant="lavender">تست جدید</Badge>
        <h1 className="mt-4 text-3xl font-black">ساخت تست روانشناسی</h1>
        <p className="mt-3 text-sm leading-7 text-muted-foreground">فعلاً برای هر سوال چهار جواب ثابت ساخته می‌شود: ۰ تا ۳. بعداً می‌توانیم ویرایش جواب‌ها را هم جدا اضافه کنیم.</p>
        <div className="mt-5"><Button asChild variant="outline"><Link href="/admin/tests">برگشت به لیست تست‌ها</Link></Button></div>
      </div>
      <TestForm mode="create" questionsText={"در روزهای اخیر چقدر احساس فشار داشته‌اید؟\nچقدر خواب یا انرژی شما تغییر کرده است؟\nچقدر تمرکز برایتان سخت بوده است؟\nچقدر نیاز به حمایت یا شنیده شدن داشته‌اید؟"} />
    </div>
  );
}
