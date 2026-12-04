import type { Metadata } from "next";
import { PhoneFlow } from "@/components/phone-flow";
import { getI18n } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.unsubscribe.title, robots: { index: false } };
}

export default async function UnsubscribePage() {
  const { t } = await getI18n();
  return (
    <div className="container-x max-w-xl py-14 sm:py-20">
      <div className="mb-8 text-center">
        <span className="eyebrow">{t.subscribe.eyebrow}</span>
        <h1 className="mt-3 text-4xl font-medium">{t.unsubscribe.title}</h1>
        <p className="mt-3 text-muted">{t.unsubscribe.body}</p>
      </div>
      <PhoneFlow mode="unsubscribe" />
    </div>
  );
}
