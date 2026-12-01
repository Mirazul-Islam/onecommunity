import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { AlertsCta } from "@/components/alerts-cta";
import { site } from "@/lib/config";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} — Janazah & Sick Visit Alerts`, template: `%s · ${site.name}` },
  description:
    "Get a text when a member of the Halifax Muslim community is ill or has passed away, so no one faces hardship alone. Visit the sick, attend the janazah, and support the community.",
  icons: { icon: "/favicon.svg" },
  openGraph: { siteName: site.name, type: "website", locale: "en_CA" },
};

export const viewport: Viewport = { themeColor: "#134640" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 btn-primary">
          Skip to content
        </a>
        <SiteHeader siteName={site.name} />
        <main id="main" className="flex-1">{children}</main>
        <SiteFooter />
        <AlertsCta />
      </body>
    </html>
  );
}
