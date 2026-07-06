import { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { ArticleCard } from "@/components/features/article-card";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "بلاگ سلامت روان",
  description: "مقالات آموزشی درباره مدیریت استرس، افسردگی، افسردگی مهاجرت و راهنماهای درمان.",
  alternates: { canonical: "/blog" }
};

export default async function BlogPage() {
  const supabase = await createClient();
  const { data: posts } = await supabase
    .from("blog_posts")
    .select("id, title, slug, excerpt, published_at, blog_categories(name)")
    .eq("is_published", true)
    .order("published_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="rounded-[2rem] glass-card p-6 md:p-8">
        <Badge variant="mint">بلاگ آموزشی</Badge>
        <h1 className="mt-4 text-3xl font-black md:text-5xl">مقالات سلامت روان</h1>
        <p className="mt-4 max-w-2xl text-sm leading-8 text-muted-foreground">مقالاتی درباره مدیریت استرس، افسردگی، سلامت روان مهاجرت و راهنماهای درمان.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {(posts || []).map((post) => <ArticleCard key={post.id} post={post} />)}
      </div>
    </div>
  );
}
