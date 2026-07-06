"use client";

import { useActionState } from "react";
import { updateProfileAction, signOutAction } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export function ProfileForm({ profile, compact = false }: { profile: any; compact?: boolean }) {
  const [state, action, pending] = useActionState(updateProfileAction, {});

  return (
    <div className={cn("space-y-5", !compact && "mx-auto max-w-xl")}>
      <Card className="glass-card">
        <CardHeader>
          <CardTitle>اطلاعات حساب</CardTitle>
          <CardDescription>نام، تلفن و آواتار خود را کامل کنید.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={action} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">نام کامل</Label>
              <Input id="fullName" name="fullName" defaultValue={profile?.full_name || ""} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">تلفن</Label>
              <Input id="phone" name="phone" defaultValue={profile?.phone || ""} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="avatarUrl">لینک آواتار</Label>
              <Input id="avatarUrl" name="avatarUrl" type="url" defaultValue={profile?.avatar_url || ""} />
            </div>
            {state.error ? <p className="rounded-2xl bg-rose-50 p-3 text-sm text-rose-700">{state.error}</p> : null}
            {state.success ? <p className="rounded-2xl bg-emerald-50 p-3 text-sm text-emerald-700">{state.success}</p> : null}
            <Button disabled={pending} className="w-full">ذخیره تغییرات</Button>
          </form>
        </CardContent>
      </Card>
      <form action={signOutAction}>
        <Button variant="outline" className="w-full">خروج از حساب</Button>
      </form>
    </div>
  );
}
