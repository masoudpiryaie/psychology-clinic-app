"use client";

import { useActionState } from "react";
import { sendPatientMessageAction } from "@/app/actions/staff";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function PatientMessageForm({ userId }: { userId: string }) {
  const [state, formAction, pending] = useActionState(sendPatientMessageAction, {});

  return (
    <form action={formAction} className="space-y-4 rounded-3xl border border-white/60 bg-white/70 p-5 shadow-soft dark:border-white/10 dark:bg-white/5">
      <input type="hidden" name="userId" value={userId} />
      <div className="space-y-2">
        <Label>عنوان پیام</Label>
        <Input name="title" placeholder="مثلاً یادآوری جلسه" required />
      </div>
      <div className="space-y-2">
        <Label>متن پیام</Label>
        <Textarea name="body" placeholder="این پیام در مرکز نوتیفیکیشن مراجع دیده می‌شود." required />
      </div>
      {state.error ? <p className="rounded-2xl bg-rose-50 p-3 text-sm text-rose-700">{state.error}</p> : null}
      {state.success ? <p className="rounded-2xl bg-emerald-50 p-3 text-sm text-emerald-700">{state.success}</p> : null}
      <Button disabled={pending}>{pending ? "در حال ارسال..." : "ارسال پیام به حساب مراجع"}</Button>
    </form>
  );
}
