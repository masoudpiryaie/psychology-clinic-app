"use client";

import { useActionState } from "react";
import { createPsychologicalTestAction, updatePsychologicalTestAction } from "@/app/actions/staff";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type TestFormProps = {
  mode: "create" | "edit";
  test?: any;
  questionsText?: string;
};

const defaultThresholds = JSON.stringify(
  [
    { label: "کم", min: 0, max: 4, interpretation: "نشانه‌ها در سطح کم دیده می‌شوند." },
    { label: "متوسط", min: 5, max: 9, interpretation: "نشانه‌ها قابل توجه هستند و بررسی بیشتر مفید است." },
    { label: "شدید", min: 10, max: 99, interpretation: "شدت نشانه‌ها بالاست و بهتر است ارزیابی تخصصی انجام شود." }
  ],
  null,
  2
);

export function TestForm({ mode, test, questionsText }: TestFormProps) {
  const action = mode === "create" ? createPsychologicalTestAction : updatePsychologicalTestAction;
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form action={formAction} className="space-y-5 rounded-[2rem] glass-card p-5 md:p-7">
      {test?.id ? <input type="hidden" name="testId" value={test.id} /> : null}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label>عنوان تست</Label>
          <Input name="title" defaultValue={test?.title || ""} required />
        </div>
        <div className="space-y-2">
          <Label>Slug انگلیسی</Label>
          <Input name="slug" defaultValue={test?.slug || ""} placeholder="stress-test" required />
        </div>
      </div>
      <div className="space-y-2">
        <Label>توضیح کوتاه</Label>
        <Textarea name="description" defaultValue={test?.description || ""} required />
      </div>
      <div className="space-y-2">
        <Label>Disclaimer</Label>
        <Textarea name="disclaimer" defaultValue={test?.disclaimer || "این تست تشخیص پزشکی نیست و فقط برای آگاهی اولیه است."} />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label>زمان تقریبی، دقیقه</Label>
          <Input name="estimatedMinutes" type="number" defaultValue={test?.estimated_minutes || 5} required />
        </div>
        <label className="mt-8 flex items-center gap-2 text-sm text-muted-foreground">
          <input type="checkbox" name="isActive" defaultChecked={test?.is_active ?? true} className="h-4 w-4" />
          فعال و قابل نمایش باشد
        </label>
      </div>
      <div className="space-y-2">
        <Label>سوال‌ها، هر سوال در یک خط</Label>
        <Textarea name="questions" className="min-h-52" defaultValue={questionsText || ""} required />
      </div>
      <div className="space-y-2">
        <Label>آستانه‌های نتیجه، JSON</Label>
        <Textarea name="thresholds" dir="ltr" className="min-h-56 font-mono text-xs" defaultValue={test?.thresholds ? JSON.stringify(test.thresholds, null, 2) : defaultThresholds} required />
      </div>
      {state.error ? <p className="rounded-2xl bg-rose-50 p-3 text-sm text-rose-700">{state.error}</p> : null}
      {state.success ? <p className="rounded-2xl bg-emerald-50 p-3 text-sm text-emerald-700">{state.success}</p> : null}
      <Button disabled={pending}>{pending ? "در حال ذخیره..." : mode === "create" ? "ساخت تست" : "ذخیره تغییرات"}</Button>
    </form>
  );
}
