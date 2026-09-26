import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Cairo } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
});

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: { default: "مَدى | ملابس معاصرة تُصنع لتبقى", template: "%s | مَدى" },
  description: "قطع أساسية معاصرة، بخامات مختارة وقصّات تدوم. اكتشفي مجموعة مَدى الجديدة.",
  openGraph: { title: "مَدى | ملابس معاصرة تُصنع لتبقى", description: "أساسيات يومية بقصّات هادئة وخامات طبيعية.", locale: "ar_EG", type: "website" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${cairo.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col"><SiteHeader />{children}</body>
    </html>
  );
}
