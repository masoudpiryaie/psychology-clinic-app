import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { TestWizard } from "@/components/features/test-wizard";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: test } = await supabase
    .from("psychological_tests")
    .select("title, description, slug")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (!test) return { title: "تست روانشناسی" };

  return {
    title: test.title,
    description: test.description,
    alternates: { canonical: `/tests/${test.slug}` }
  };
}

export default async function TestDetailPage({ params }: Props) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: test } = await supabase
    .from("psychological_tests")
    .select("id, title, description, test_questions(id, question, sort_order, test_answers(id, label, score, sort_order))")
    .eq("slug", slug)
    .eq("is_active", true)
    .single();

  if (!test) notFound();

  const sorted = {
    ...test,
    test_questions: [...(test.test_questions || [])]
      .sort((a: any, b: any) => a.sort_order - b.sort_order)
      .map((q: any) => ({ ...q, test_answers: [...(q.test_answers || [])].sort((a: any, b: any) => a.sort_order - b.sort_order) }))
  };

  return (
    <div className="mx-auto max-w-2xl">
      <TestWizard test={sorted as any} />
    </div>
  );
}
