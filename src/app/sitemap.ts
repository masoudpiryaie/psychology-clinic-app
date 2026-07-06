import type { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";
import { clinicConfig } from "@/config/clinic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = clinicConfig.siteUrl;
  const supabase = await createClient();
  const now = new Date();

  const [{ data: posts }, { data: tests }, { data: doctors }] = await Promise.all([
    supabase.from("blog_posts").select("slug, updated_at, published_at").eq("is_published", true),
    supabase.from("psychological_tests").select("slug, updated_at").eq("is_active", true),
    supabase.from("doctors").select("slug, updated_at").eq("is_active", true)
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${baseUrl}/book`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/tests`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/blog`, lastModified: now, changeFrequency: "daily", priority: 0.75 }
  ];

  const doctorRoutes = (doctors || []).map((doctor: any) => ({
    url: `${baseUrl}/doctors/${doctor.slug}`,
    lastModified: doctor.updated_at ? new Date(doctor.updated_at) : now,
    changeFrequency: "monthly" as const,
    priority: 0.85
  }));

  const testRoutes = (tests || []).map((test: any) => ({
    url: `${baseUrl}/tests/${test.slug}`,
    lastModified: test.updated_at ? new Date(test.updated_at) : now,
    changeFrequency: "monthly" as const,
    priority: 0.7
  }));

  const blogRoutes = (posts || []).map((post: any) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: post.updated_at ? new Date(post.updated_at) : post.published_at ? new Date(post.published_at) : now,
    changeFrequency: "weekly" as const,
    priority: 0.65
  }));

  return [...staticRoutes, ...doctorRoutes, ...testRoutes, ...blogRoutes];
}
