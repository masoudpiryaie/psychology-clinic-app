import Link from "next/link";
import { Metadata } from "next";
import { requireRole } from "@/lib/staff-auth";
import { formatPersianDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = { title: "مدیریت تست‌ها" };

export default async function AdminTestsPage() {
  const { supabase } = await requireRole(["admin"]);
  const { data: tests } = await supabase
    .from("psychological_tests")
    .select("id, title, slug, description, is_active, estimated_minutes, created_at")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="rounded-[2rem] glass-card p-6 md:p-8">
        <Badge variant="lavender">مدیریت تست‌ها</Badge>
        <h1 className="mt-4 text-3xl font-black">تست‌های روانشناسی</h1>
        <p className="mt-3 text-sm leading-7 text-muted-foreground">اینجا ادمین می‌تواند تست جدید بسازد یا تست‌های قبلی را ویرایش کند.</p>
        <div className="mt-5 flex gap-3">
          <Button asChild><Link href="/admin/tests/new">ساخت تست جدید</Link></Button>
          <Button asChild variant="outline"><Link href="/admin">برگشت به داشبورد</Link></Button>
        </div>
      </div>

      <Card className="glass-card">
        <CardContent className="p-5">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-right text-sm">
              <thead className="text-muted-foreground">
                <tr className="border-b">
                  <th className="p-3">عنوان</th>
                  <th className="p-3">Slug</th>
                  <th className="p-3">زمان</th>
                  <th className="p-3">وضعیت</th>
                  <th className="p-3">ایجاد</th>
                  <th className="p-3">عملیات</th>
                </tr>
              </thead>
              <tbody>
                {(tests || []).map((test: any) => (
                  <tr key={test.id} className="border-b border-border/60 align-top">
                    <td className="p-3 font-bold">{test.title}<p className="mt-1 max-w-sm text-xs font-normal leading-6 text-muted-foreground">{test.description}</p></td>
                    <td className="p-3" dir="ltr">{test.slug}</td>
                    <td className="p-3">{test.estimated_minutes} دقیقه</td>
                    <td className="p-3"><Badge variant={test.is_active ? "mint" : "outline"}>{test.is_active ? "فعال" : "غیرفعال"}</Badge></td>
                    <td className="p-3">{formatPersianDate(test.created_at)}</td>
                    <td className="p-3"><Button asChild size="sm" variant="soft"><Link href={`/admin/tests/${test.id}/edit`}>ویرایش</Link></Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
