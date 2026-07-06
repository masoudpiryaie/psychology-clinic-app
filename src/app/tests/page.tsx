import Link from "next/link";
import { Metadata } from "next";
import { ArrowLeft, ClipboardList } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "تست‌های روانشناسی",
  description: "انجام تست‌های اولیه سلامت روان مانند اضطراب، افسردگی، استرس و پرسشنامه طرحواره درمانی.",
  alternates: { canonical: "/tests" }
};

export default async function TestsPage() {
  const supabase = await createClient();
  const { data: tests } = await supabase.from("psychological_tests").select("id, title, slug, description, estimated_minutes").eq("is_active", true).order("created_at");

  return (
    <div className="space-y-6">
      <div className="rounded-[2rem] glass-card p-6 md:p-8">
        <Badge variant="lavender"><ClipboardList className="ml-1 h-3 w-3" /> غربالگری اولیه</Badge>
        <h1 className="mt-4 text-3xl font-black md:text-5xl">تست‌های روانشناسی</h1>
        <p className="mt-4 max-w-2xl text-sm leading-8 text-muted-foreground md:text-base">
          این تست‌ها برای شناخت اولیه طراحی شده‌اند و نتیجه آن‌ها تشخیص قطعی نیست. برای تصمیم درمانی، نتیجه باید توسط متخصص بررسی شود.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {(tests || []).map((test) => (
          <Card key={test.id} className="glass-card transition hover:-translate-y-1 hover:shadow-glass">
            <CardContent className="p-5">
              <Badge variant="mint">{test.estimated_minutes} دقیقه</Badge>
              <h2 className="mt-4 text-xl font-black">{test.title}</h2>
              <p className="mt-3 line-clamp-3 text-sm leading-7 text-muted-foreground">{test.description}</p>
              <Button asChild className="mt-5 w-full">
                <Link href={`/tests/${test.slug}`}>شروع تست <ArrowLeft className="h-4 w-4" /></Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
