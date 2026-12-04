import type { Metadata } from "next";
import Link from "next/link";
import { Bell } from "lucide-react";
import { SeedArt } from "@/components/art";
import { getI18n } from "@/lib/i18n-server";
import { localePath } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.thankYou.title, robots: { index: false } };
}

export default async function ThankYouPage() {
  const { lang, t } = await getI18n();
  const l = (path: string) => localePath(lang, path);
  return (
    <div className="container-x max-w-2xl py-16 text-center sm:py-24">
      <SeedArt id="thanks-seed" className="mx-auto w-48 drop-shadow-xl" />
      <p lang="ar" className="arabic mt-8 text-4xl text-gold-deep">جَزَاكُمُ اللَّهُ خَيْرًا</p>
      {lang === "en" && <h1 className="mt-4 text-4xl font-medium sm:text-5xl">{t.thankYou.title}</h1>}
      <p className="mx-auto mt-4 max-w-lg text-lg leading-relaxed text-muted">{t.thankYou.body}</p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link href={l("/")} className="btn-ghost">{t.common.backHome}</Link>
        <Link href={l("/subscribe")} className="btn-primary">
          <Bell className="size-4" /> {t.thankYou.cta}
        </Link>
      </div>
    </div>
  );
}
