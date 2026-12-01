import type { Metadata, Viewport } from "next";
import { LanguageProvider } from "@/components/LanguageProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ullaasam (ഉല്ലാസം) — Calicut & Kerala Tourism",
  description:
    "Minimal, all-in-one Calicut (Kozhikode) tourism booking platform: Kerala-wide pickup & drop, Bike to Luxury Bus fleet, Malabar dining & curated stays.",
  applicationName: "Ullaasam",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Ullaasam",
  },
  icons: {
    icon: "/icons/icon-192.svg",
    apple: "/icons/icon-192.svg",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#0A3D39",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
