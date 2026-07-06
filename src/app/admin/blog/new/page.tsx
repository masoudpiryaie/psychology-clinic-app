"use client";

import { useActionState } from "react";
import { createBlogPostAction } from "@/app/actions/blog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function NewBlogPostPage() {
  const [state, action, pending] = useActionState(createBlogPostAction, {});

  return (
    <Card className="mx-auto max-w-2xl glass-card">
      <CardHeader>
        <CardTitle>ساخت پست جدید</CardTitle>
        <CardDescription>برای نمونه MVP، categoryId را از Supabase کپی کنید. در مرحله بعد می‌توان select داینامیک ساخت.</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={action} className="space-y-4">
          <div className="space-y-2"><Label>عنوان</Label><Input name="title" required /></div>
          <div className="space-y-2"><Label>اسلاگ انگلیسی</Label><Input name="slug" required placeholder="stress-management-guide" /></div>
          <div className="space-y-2"><Label>خلاصه</Label><Input name="excerpt" required /></div>
          <div className="space-y-2"><Label>Category ID</Label><Input name="categoryId" required /></div>
          <div className="space-y-2"><Label>محتوا Markdown</Label><Textarea name="content" required className="min-h-64" /></div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isPublished" /> منتشر شود</label>
          {state.error ? <p className="rounded-2xl bg-rose-50 p-3 text-sm text-rose-700">{state.error}</p> : null}
          {state.success ? <p className="rounded-2xl bg-emerald-50 p-3 text-sm text-emerald-700">{state.success}</p> : null}
          <Button disabled={pending} className="w-full">ذخیره پست</Button>
        </form>
      </CardContent>
    </Card>
  );
}
