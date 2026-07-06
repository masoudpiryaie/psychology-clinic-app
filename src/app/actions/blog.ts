"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { blogPostSchema } from "@/lib/validations";

export type BlogState = { error?: string; success?: string };

export async function createBlogPostAction(_: BlogState, formData: FormData): Promise<BlogState> {
  const parsed = blogPostSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug"),
    excerpt: formData.get("excerpt"),
    content: formData.get("content"),
    categoryId: formData.get("categoryId"),
    isPublished: formData.get("isPublished") === "on"
  });

  if (!parsed.success) return { error: parsed.error.errors[0]?.message || "اطلاعات پست معتبر نیست" };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "ابتدا وارد شوید" };

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "admin") return { error: "دسترسی ادمین لازم است" };

  const { categoryId, isPublished, ...post } = parsed.data;

  const { error } = await supabase.from("blog_posts").insert({
    ...post,
    category_id: categoryId,
    is_published: isPublished,
    author_id: user.id,
    published_at: isPublished ? new Date().toISOString() : null
  });

  if (error) return { error: error.message };
  revalidatePath("/blog");
  return { success: "پست ذخیره شد" };
}
