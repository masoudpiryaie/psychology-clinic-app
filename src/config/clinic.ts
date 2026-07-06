export const clinicConfig = {
  name: "MindCare Clinic",
  faName: "کلینیک روانشناسی ذهن‌آرام",
  description:
    "رزرو آنلاین جلسه روانشناسی، انجام تست‌های سلامت روان و پیگیری نتایج در داشبورد شخصی.",
  keywords: [
    "روانشناسی آنلاین",
    "رزرو مشاوره روانشناسی",
    "مدیریت استرس",
    "افسردگی مهاجرت",
    "طرحواره درمانی",
    "تست روانشناسی"
  ],
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  defaultDoctorImage: "/images/doctor-portrait.svg",
  booking: {
    showPricing: process.env.NEXT_PUBLIC_SHOW_BOOKING_PRICING !== "false",
    defaultFeeAmount: 850000,
    defaultFeeCurrency: "تومان",
    defaultDurationMinutes: 50
  }
};

export function formatConsultationFee(amount?: number | null, currency?: string | null) {
  if (!amount) return "بعد از هماهنگی";
  return `${new Intl.NumberFormat("fa-IR").format(amount)} ${currency || clinicConfig.booking.defaultFeeCurrency}`;
}
