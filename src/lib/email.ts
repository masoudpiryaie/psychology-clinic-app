import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;
const from = process.env.EMAIL_FROM || "MindCare <noreply@example.com>";

export async function sendEmail({ to, subject, html }: { to?: string | null; subject: string; html: string }) {
  if (!resend || !to) return { skipped: true };
  try {
    return await resend.emails.send({ from, to, subject, html });
  } catch (error) {
    console.error("Email error", error);
    return { error: true };
  }
}

export function appointmentEmailHtml({ name, date }: { name?: string | null; date: string }) {
  return `
    <div style="font-family:Arial,sans-serif;line-height:1.7;color:#233044">
      <h2>رزرو شما ثبت شد</h2>
      <p>${name || "دوست عزیز"}، درخواست رزرو شما برای ${date} دریافت شد.</p>
      <p>وضعیت فعلی: در انتظار تأیید</p>
    </div>
  `;
}

export function testResultEmailHtml({ testName, severity }: { testName: string; severity: string }) {
  return `
    <div style="font-family:Arial,sans-serif;line-height:1.7;color:#233044">
      <h2>نتیجه تست آماده است</h2>
      <p>نتیجه تست ${testName}: ${severity}</p>
      <p>این نتیجه فقط برای غربالگری اولیه است و جایگزین تشخیص تخصصی نیست.</p>
    </div>
  `;
}
