"use client";

import { useActionState, useMemo, useState } from "react";
import { CalendarDays, MessageCircle, WalletCards } from "lucide-react";
import { createAppointmentAction } from "@/app/actions/appointments";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { clinicConfig, formatConsultationFee } from "@/config/clinic";

type DoctorOption = {
  id: string;
  name: string;
  title?: string | null;
  consultation_fee_amount?: number | null;
  consultation_fee_currency?: string | null;
  consultation_duration_minutes?: number | null;
  show_pricing?: boolean | null;
};

export function BookForm({ doctorId, doctors }: { doctorId?: string; doctors: DoctorOption[] }) {
  const [state, action, pending] = useActionState(createAppointmentAction, {});
  const defaultDoctor = doctorId || doctors[0]?.id;
  const [selectedDoctorId, setSelectedDoctorId] = useState(defaultDoctor);

  const selectedDoctor = useMemo(
    () => doctors.find((doctor) => doctor.id === selectedDoctorId) || doctors[0],
    [doctors, selectedDoctorId]
  );

  const showPricing = clinicConfig.booking.showPricing && selectedDoctor?.show_pricing !== false;
  const feeText = formatConsultationFee(
    selectedDoctor?.consultation_fee_amount || clinicConfig.booking.defaultFeeAmount,
    selectedDoctor?.consultation_fee_currency || clinicConfig.booking.defaultFeeCurrency
  );
  const duration = selectedDoctor?.consultation_duration_minutes || clinicConfig.booking.defaultDurationMinutes;

  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><CalendarDays className="h-5 w-5 text-primary" /> رزرو جلسه</CardTitle>
        <CardDescription>تاریخ و ساعت مناسب را انتخاب کنید. وضعیت رزرو ابتدا «در انتظار» می‌ماند.</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={action} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="doctorId">روانشناس</Label>
            <select
              id="doctorId"
              name="doctorId"
              value={selectedDoctorId}
              onChange={(event) => setSelectedDoctorId(event.target.value)}
              className="h-12 w-full rounded-2xl border border-input bg-white/80 px-4 text-sm dark:bg-white/5"
            >
              {doctors.map((doctor) => <option key={doctor.id} value={doctor.id}>{doctor.name}</option>)}
            </select>
          </div>

          {showPricing ? (
            <div className="rounded-3xl border border-secondary/30 bg-secondary/10 p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/80 text-primary shadow-sm dark:bg-white/10">
                  <WalletCards className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-bold">تعرفه جلسه مشاوره</p>
                  <p className="mt-1 text-lg font-black text-primary">{feeText}</p>
                  <p className="mt-1 text-xs text-muted-foreground">مدت جلسه: {duration} دقیقه. این بخش با env قابل خاموش شدن است.</p>
                </div>
              </div>
            </div>
          ) : null}

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="date">تاریخ</Label>
              <Input id="date" name="date" type="date" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="time">ساعت</Label>
              <Input id="time" name="time" type="time" required />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="consultationType">نوع مشاوره</Label>
            <select id="consultationType" name="consultationType" className="h-12 w-full rounded-2xl border border-input bg-white/80 px-4 text-sm dark:bg-white/5">
              <option value="whatsapp">WhatsApp</option>
              <option value="google_meet">Google Meet</option>
              <option value="bale">Bale</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="notes">توضیح کوتاه، اختیاری</Label>
            <Textarea id="notes" name="notes" placeholder="مثلاً: ترجیح می‌دهم جلسه عصر باشد..." />
          </div>
          {state.error ? <p className="rounded-2xl bg-rose-50 p-3 text-sm text-rose-700">{state.error}</p> : null}
          {state.success ? <p className="rounded-2xl bg-emerald-50 p-3 text-sm text-emerald-700">{state.success}</p> : null}
          <Button type="submit" disabled={pending || !doctors.length} className="w-full">
            <MessageCircle className="h-4 w-4" /> {pending ? "در حال ثبت..." : "ثبت رزرو"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
