import type { Metadata } from "next";
import { Info } from "lucide-react";
import { ReportForm } from "@/components/report-form";
import { getI18n } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t.report.metaTitle, description: t.report.metaDescription };
}

export default async function ReportPage() {
  const { t } = await getI18n();
  const r = t.report;
  return (
    <div className="relative overflow-hidden">
      <div className="pattern-bg absolute inset-x-0 top-0 h-[420px] opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      <div className="container-x relative grid gap-10 py-12 sm:py-16 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14 lg:py-20">
        <div className="lg:sticky lg:top-24 lg:self-start lg:pt-4">
          <span className="eyebrow">{r.eyebrow}</span>
          <h1 className="mt-3 text-4xl font-medium leading-tight sm:text-5xl">{r.title}</h1>
          <p className="mt-4 max-w-lg text-lg leading-relaxed text-muted">{r.body}</p>

          <ol className="relative mt-8 space-y-5">
            <span className="absolute inset-y-5 start-[19px] w-px bg-linen" aria-hidden="true" />
            {r.steps.map((s, i) => (
              <li key={s.title} className="relative flex gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white font-display text-lg font-semibold text-emerald shadow-soft ring-1 ring-linen">
                  {i + 1}
                </span>
                <span className="pt-1">
                  <span className="block font-semibold">{s.title}</span>
                  <span className="block text-sm text-muted">{s.body}</span>
                </span>
              </li>
            ))}
          </ol>

          <p className="mt-8 flex max-w-lg gap-3 rounded-2xl border border-gold/40 bg-gold/10 p-4 text-sm leading-relaxed text-ink/85">
            <Info className="mt-0.5 size-4 shrink-0 text-gold-deep" /> {r.urgent}
          </p>
        </div>
        <div>
          <ReportForm />
        </div>
      </div>
    </div>
  );
}
