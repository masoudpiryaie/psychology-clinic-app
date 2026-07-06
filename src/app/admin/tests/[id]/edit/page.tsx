import Link from "next/link";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/staff-auth";
import { TestForm } from "@/components/staff/test-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "ویرایش تست" };

type Props = { params: Promise<{ id: string }> };

export default async function EditTestPage({ params }: Props) {
  const { id } = await params;
  const { supabase } = await requireRole(["admin"]);

  const { data: test } = await supabase
    .from("psychological_tests")
    .select("*, test_questions(id, question, sort_order)")
    .eq("id", id)
    .maybeSingle();

  if (!test) notFound();

  const questionsText = (test.test_questions || [])
    .sort((a: any, b: any) => a.sort_order - b.sort_order)
    .map((q: any) => q.question)
    .join("\n");

  return (
    <div className="space-y-6">
      <div className="rounded-[2rem] glass-card p-6 md:p-8">
        <Badge variant="lavender">ویرایش تست</Badge>
        <h1 className="mt-4 text-3xl font-black">{test.title}</h1>
        <p className="mt-3 text-sm leading-7 text-muted-foreground">با ذخیره، سوال‌های قبلی حذف و سوال‌های جدید دوباره ساخته می‌شوند.</p>
        <div className="mt-5 flex gap-3">
          <Button asChild variant="outline"><Link href="/admin/tests">برگشت</Link></Button>
          <Button asChild variant="soft"><Link href={`/tests/${test.slug}`}>دیدن تست</Link></Button>
        </div>
      </div>
      <TestForm mode="edit" test={test} questionsText={questionsText} />
    </div>
  );
}
