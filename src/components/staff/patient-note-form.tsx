"use client";

import { useActionState } from "react";
import { createPatientNoteAction } from "@/app/actions/staff";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function PatientNoteForm({ userId, appointmentId }: { userId: string; appointmentId?: string }) {
  const [state, formAction, pending] = useActionState(createPatientNoteAction, {});

  return (
    <form action={formAction} className="space-y-4 rounded-3xl border border-white/60 bg-white/70 p-5 shadow-soft dark:border-white/10 dark:bg-white/5">
      <input type="hidden" name="userId" value={userId} />
      <input type="hidden" name="appointmentId" value={appointmentId || ""} />
      <div className="space-y-2">
        <Label>عنوان یادداشت</Label>
        <Input name="title" defaultValue="یادداشت درمانگر" required />
      </div>
      <div className="space-y-2">
        <Label>متن یادداشت</Label>
        <Textarea name="body" placeholder="یادداشت، تمرین پیشنهادی، جمع‌بندی کوتاه جلسه..." required />
      </div>
      <label className="flex items-center gap-2 text-sm text-muted-foreground">
        <input type="checkbox" name="visibleToPatient" defaultChecked className="h-4 w-4" />
        این یادداشت در حساب کاربری بیمار دیده شود
      </label>
      {state.error ? <p className="rounded-2xl bg-rose-50 p-3 text-sm text-rose-700">{state.error}</p> : null}
      {state.success ? <p className="rounded-2xl bg-emerald-50 p-3 text-sm text-emerald-700">{state.success}</p> : null}
      <Button disabled={pending}>{pending ? "در حال ذخیره..." : "ثبت یادداشت"}</Button>
    </form>
  );
}
