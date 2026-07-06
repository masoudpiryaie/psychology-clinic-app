import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { JsonLd } from "@/components/seo/json-ld";
import { clinicConfig } from "@/config/clinic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: post } = await supabase
    .from("blog_posts")
    .select("title, excerpt, slug, published_at, updated_at")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();

  if (!post) return { title: "مقاله" };

  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      publishedTime: post.published_at || undefined,
      modifiedTime: post.updated_at || undefined
    }
  };
}

export default async function BlogDetailPage({ params }: Props) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: post } = await supabase
    .from("blog_posts")
    .select("*, blog_categories(name, slug)")
    .eq("slug", slug)
    .eq("is_published", true)
    .single();

  if (!post) notFound();

  return (
    <article className="mx-auto max-w-3xl space-y-6">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title,
          description: post.excerpt,
          datePublished: post.published_at,
          dateModified: post.updated_at,
          mainEntityOfPage: `${clinicConfig.siteUrl}/blog/${post.slug}`,
          author: { "@type": "Organization", name: clinicConfig.faName }
        }}
      />
      <Card className="glass-card">
        <CardContent className="p-6 md:p-8">
          <Badge variant="mint">{post.blog_categories?.name}</Badge>
          <h1 className="mt-4 text-3xl font-black leading-tight md:text-5xl">{post.title}</h1>
          <p className="mt-4 text-base leading-8 text-muted-foreground">{post.excerpt}</p>
        </CardContent>
      </Card>
      <Card className="glass-card">
        <CardContent className="prose prose-slate max-w-none p-6 leading-8 prose-headings:font-black prose-p:leading-8 dark:prose-invert md:p-8">
          <ReactMarkdown>{post.content}</ReactMarkdown>
        </CardContent>
      </Card>
    </article>
  );
}
