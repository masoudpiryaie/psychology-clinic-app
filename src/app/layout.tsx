import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppShell } from "@/components/layout/app-shell";
import { ThemeProvider } from "@/components/layout/theme-provider";
import { clinicConfig } from "@/config/clinic";

const siteUrl = clinicConfig.siteUrl;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: clinicConfig.name,
  title: {
    default: `${clinicConfig.faName} | رزرو آنلاین مشاوره روانشناسی`,
    template: `%s | ${clinicConfig.faName}`
  },
  description: clinicConfig.description,
  keywords: clinicConfig.keywords,
  authors: [{ name: clinicConfig.faName }],
  creator: clinicConfig.faName,
  publisher: clinicConfig.faName,
  category: "healthcare",
  alternates: {
    canonical: "/",
    languages: {
      fa: "/",
      en: "/en"
    }
  },
  openGraph: {
    title: `${clinicConfig.faName} | رزرو مشاوره روانشناسی`,
    description: clinicConfig.description,
    url: siteUrl,
    siteName: clinicConfig.faName,
    locale: "fa_IR",
    type: "website",
    images: [
      {
        url: "/images/doctor-portrait.svg",
        width: 720,
        height: 860,
        alt: "روانشناس کلینیک ذهن‌آرام"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: `${clinicConfig.faName} | رزرو مشاوره روانشناسی`,
    description: clinicConfig.description,
    images: ["/images/doctor-portrait.svg"]
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1
    }
  },
  icons: {
    icon: "/icon.svg"
  },
  manifest: "/manifest.webmanifest"
};

export const viewport: Viewport = {
  themeColor: "#F7F8FA",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
          <AppShell>{children}</AppShell>
        </ThemeProvider>
      </body>
    </html>
  );
}
