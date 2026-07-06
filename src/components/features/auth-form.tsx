"use client";

import { useActionState } from "react";

import { signInAction, signUpAction } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type AuthFormState = {
  error?: string;
  success?: string;
};

type AuthFormProps = {
  mode: "login" | "signup";
  next?: string;
};

export function AuthForm({ mode, next = "/profile" }: AuthFormProps) {
  const isLogin = mode === "login";

  const initialState: AuthFormState = {
    error: undefined,
    success: undefined,
  };

  const [state, formAction, pending] = useActionState(
    isLogin ? signInAction : signUpAction,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <Input
          id="email"
          name="email"
          type="email"
          placeholder="ایمیل"
          required
        />
      </div>

      <div>
        <Input
          id="password"
          name="password"
          type="password"
          placeholder="رمز عبور"
          minLength={6}
          required
        />
      </div>

      {state.error ? (
        <p className="rounded-2xl bg-rose-50 p-3 text-sm text-rose-700">
          {state.error}
        </p>
      ) : null}

      {state.success ? (
        <p className="rounded-2xl bg-emerald-50 p-3 text-sm text-emerald-700">
          {state.success}
        </p>
      ) : null}

      <Button disabled={pending} className="w-full">
        {pending ? "لطفاً صبر کنید..." : isLogin ? "ورود" : "ثبت‌نام"}
      </Button>
    </form>
  );
}
