"use client";

import { useMemo, useState, useTransition } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { submitTestResultAction, type TestSubmitState } from "@/app/actions/tests";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type Option = { id: string; label: string; score: number };
type Question = { id: string; question: string; test_answers: Option[] };
type Test = { id: string; title: string; description: string; test_questions: Question[] };

export function TestWizard({ test }: { test: Test }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<TestSubmitState | null>(null);

  const questions = test.test_questions || [];
  const current = questions[step];
  const progress = useMemo(() => ((step + 1) / questions.length) * 100, [step, questions.length]);
  const canGoNext = Boolean(current && answers[current.id]);

  const finish = () => {
    startTransition(async () => {
      const response = await submitTestResultAction(test.id, answers);
      setResult(response);
    });
  };

  if (result?.success) {
    return (
      <Card className="glass-card animate-fade-up">
        <CardHeader>
          <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-secondary/25 text-teal-700">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <CardTitle>نتیجه ذخیره شد</CardTitle>
          <CardDescription>این نتیجه فقط برای غربالگری اولیه است و جایگزین تشخیص روانشناس نیست.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-3xl bg-white/70 p-5 dark:bg-white/5">
            <p className="text-sm text-muted-foreground">امتیاز کل</p>
            <p className="mt-1 text-3xl font-black text-primary">{result.totalScore}</p>
          </div>
          <div className="rounded-3xl bg-white/70 p-5 dark:bg-white/5">
            <p className="text-sm text-muted-foreground">سطح</p>
            <p className="mt-1 text-xl font-black">{result.severity}</p>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">{result.interpretation}</p>
          </div>
          <Button asChild className="w-full"><a href="/dashboard">رفتن به داشبورد</a></Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-card overflow-hidden">
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <Badge variant="lavender">سوال {step + 1} از {questions.length}</Badge>
          <span className="text-xs text-muted-foreground">ذخیره امن در داشبورد</span>
        </div>
        <Progress value={progress} />
        <CardTitle className="leading-8">{test.title}</CardTitle>
        <CardDescription>{test.description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <h2 className="text-xl font-black leading-9">{current?.question}</h2>
        <div className="space-y-3">
          {current?.test_answers.map((option) => {
            const selected = answers[current.id] === option.id;
            return (
              <button
                type="button"
                key={option.id}
                onClick={() => setAnswers((prev) => ({ ...prev, [current.id]: option.id }))}
                className={cn(
                  "w-full rounded-3xl border bg-white/75 p-4 text-right text-sm font-semibold leading-7 shadow-sm transition active:scale-[0.99] dark:bg-white/5",
                  selected ? "border-primary bg-primary/10 text-primary shadow-glass" : "border-border hover:border-primary/40"
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        {result?.error ? <p className="rounded-2xl bg-rose-50 p-3 text-sm text-rose-700">{result.error}</p> : null}

        <div className="flex gap-3 pt-2">
          <Button variant="outline" type="button" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
            <ArrowRight className="h-4 w-4" /> قبلی
          </Button>
          {step < questions.length - 1 ? (
            <Button type="button" disabled={!canGoNext} className="flex-1" onClick={() => setStep((s) => s + 1)}>
              بعدی <ArrowLeft className="h-4 w-4" />
            </Button>
          ) : (
            <Button type="button" disabled={!canGoNext || isPending} className="flex-1" onClick={finish}>
              {isPending ? "در حال محاسبه..." : "مشاهده نتیجه"}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
