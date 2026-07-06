"use client";

import { useActionState } from "react";
import { updateAppointmentStatusAction } from "@/app/actions/staff";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AppointmentStatusForm({
  appointmentId,
  status,
  meetingUrl,
  isPaid
}: {
  appointmentId: string;
  status: string;
  meetingUrl?: string | null;
  isPaid?: boolean | null;
}) {
  const [state, formAction, pending] = useActionState(updateAppointmentStatusAction, {});

  return (
    <form action={formAction} className="space-y-3 rounded-2xl bg-white/70 p-4 dark:bg-white/5">
      <input type="hidden" name="appointmentId" value={appointmentId} />
      <div className="grid gap-3 md:grid-cols-[1fr_1.4fr_auto] md:items-end">
        <div className="space-y-2">
          <Label>وضعیت</Label>
          <select name="status" defaultValue={status} className="h-11 w-full rounded-2xl border border-input bg-white/80 px-3 text-sm dark:bg-white/5">
            <option value="pending">در انتظار</option>
            <option value="confirmed">تأیید شده</option>
            <option value="cancelled">لغو شده</option>
            <option value="completed">انجام شده</option>
          </select>
        </div>
        <div className="space-y-2">
          <Label>لینک جلسه، اختیاری</Label>
          <Input name="meetingUrl" defaultValue={meetingUrl || ""} placeholder="Google Meet / WhatsApp / Bale link" />
        </div>
        <Button disabled={pending} size="sm" className="h-11">ذخیره</Button>
      </div>
      <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-border/70 bg-white/60 p-3 text-sm font-semibold dark:bg-white/5">
        <input type="checkbox" name="isPaid" defaultChecked={Boolean(isPaid)} className="h-4 w-4 rounded border-input" />
        پرداخت انجام شده است
      </label>
      {state.error ? <p className="text-sm text-rose-600">{state.error}</p> : null}
      {state.success ? <p className="text-sm text-emerald-700">{state.success}</p> : null}
    </form>
  );
}
