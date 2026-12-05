import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { AlertsCta } from "@/components/alerts-cta";
import { LangProvider } from "@/components/lang-provider";
import { FirebaseAnalytics } from "@/components/firebase-analytics";
import { site } from "@/lib/config";
import { getI18n } from "@/lib/i18n-server";
import { dirOf } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { lang, t } = await getI18n();
  return {
    metadataBase: new URL(site.url),
    title: { default: `${t.siteName} — ${t.meta.title}`, template: `%s · ${t.siteName}` },
    description: t.meta.description,
    icons: { icon: "/favicon.svg", apple: "/apple-icon" },
    openGraph: { siteName: t.siteName, type: "website", locale: lang === "ar" ? "ar" : "en_CA" },
    twitter: { card: "summary_large_image" },
  };
}

export const viewport: Viewport = { themeColor: "#134640" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { lang, t } = await getI18n();
  return (
    <html lang={lang} dir={dirOf(lang)}>
      <body className="flex min-h-dvh flex-col">
        <LangProvider lang={lang}>
          <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 btn-primary">
            {t.common.skip}
          </a>
          <SiteHeader />
          <main id="main" className="flex-1">{children}</main>
          <SiteFooter />
          <AlertsCta />
          <FirebaseAnalytics />
        </LangProvider>
      </body>
    </html>
  );
}
