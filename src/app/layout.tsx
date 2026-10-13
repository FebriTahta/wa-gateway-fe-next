import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { themeInitScript } from "@/lib/theme-config";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const DESCRIPTION =
  "Kirim notifikasi, pengingat, dan balasan otomatis WhatsApp dari sistem Anda lewat REST API. Tanpa langganan, Rp0 per pesan, berjalan di server Anda sendiri.";

export const metadata: Metadata = {
  // Share previews need absolute image URLs, so this must be the public domain in production.
  metadataBase: new URL(SITE_URL),
  applicationName: "WA Gateway",
  title: {
    default: "WA Gateway · API WhatsApp gratis & mandiri",
    template: "%s · WA Gateway",
  },
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "WA Gateway",
    title: "WA Gateway · API WhatsApp gratis & mandiri",
    description: DESCRIPTION,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "WA Gateway · API WhatsApp gratis & mandiri",
    description: DESCRIPTION,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      data-accent="emerald"
      data-radius="md"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          {children}
          <Toaster richColors position="top-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}
