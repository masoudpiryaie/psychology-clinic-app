"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { sendEmail, testResultEmailHtml } from "@/lib/email";

export type TestSubmitState = {
  error?: string;
  success?: string;
  totalScore?: number;
  severity?: string;
  interpretation?: string;
};

type Threshold = { label: string; min: number; max: number; interpretation: string };

export async function submitTestResultAction(testId: string, answers: Record<string, string>): Promise<TestSubmitState> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "برای ذخیره نتیجه باید وارد حساب شوید" };

  const { data: test, error: testError } = await supabase
    .from("psychological_tests")
    .select("id, title, thresholds, test_questions(id, test_answers(id, score))")
    .eq("id", testId)
    .single();

  if (testError || !test) return { error: "تست پیدا نشد" };

  const questions = test.test_questions || [];
  if (Object.keys(answers).length !== questions.length) {
    return { error: "لطفاً به همه سوال‌ها پاسخ دهید" };
  }

  let totalScore = 0;
  const savedAnswers: Record<string, { answerId: string; score: number }> = {};

  for (const question of questions as any[]) {
    const selectedAnswerId = answers[question.id];
    const option = question.test_answers?.find((a: any) => a.id === selectedAnswerId);
    if (!option) return { error: "یکی از پاسخ‌ها معتبر نیست" };
    totalScore += option.score;
    savedAnswers[question.id] = { answerId: selectedAnswerId, score: option.score };
  }

  const thresholds = (test.thresholds || []) as Threshold[];
  const matched = thresholds.find((item) => totalScore >= item.min && totalScore <= item.max) || thresholds[0];
  const severity = matched?.label || "نامشخص";
  const interpretation = matched?.interpretation || "نتیجه نیاز به بررسی بیشتر دارد.";

  const { data: result, error } = await supabase
    .from("test_results")
    .insert({
      user_id: user.id,
      test_id: testId,
      total_score: totalScore,
      severity,
      interpretation,
      answers: savedAnswers
    })
    .select("id")
    .single();

  if (error) return { error: error.message };

  await supabase.from("notifications").insert({
    user_id: user.id,
    title: "نتیجه تست آماده شد",
    body: `نتیجه ${test.title}: ${severity}`,
    event_type: "test_completed",
    related_id: result.id
  });

  await sendEmail({
    to: user.email,
    subject: "نتیجه تست روانشناسی شما",
    html: testResultEmailHtml({ testName: test.title, severity })
  });

  revalidatePath("/dashboard");
  return { success: "نتیجه ذخیره شد", totalScore, severity, interpretation };
}
