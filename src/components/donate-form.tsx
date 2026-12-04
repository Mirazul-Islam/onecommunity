"use client";

import { useMemo, useState } from "react";
import { HeartHandshake, HeartPulse, Lock, Moon, Sparkles } from "lucide-react";
import { useI18n } from "./lang-provider";
import { getDict } from "@/lib/dictionaries";
import { intlLocale } from "@/lib/i18n";

const FUNDS = [
  { key: "general", icon: Sparkles },
  { key: "janazah", icon: Moon },
  { key: "sick", icon: HeartPulse },
] as const;

const AMOUNTS = [20, 50, 100, 250, 500];

export function DonateForm({
  siteName,
  siteUrl,
  hostedButtonId,
  business,
  currency,
}: {
  siteName: string;
  siteUrl: string;
  hostedButtonId: string;
  business: string;
  currency: string;
}) {
  const { lang, t } = useI18n();
  const d = t.donateForm;
  const [fund, setFund] = useState<(typeof FUNDS)[number]["key"]>("general");
  const [amount, setAmount] = useState<number | null>(50);
  const [custom, setCustom] = useState("");
  const configured = Boolean(hostedButtonId || business);

  const finalAmount = custom ? Number(custom) : amount;
  const valid = finalAmount != null && Number.isFinite(finalAmount) && finalAmount >= 1;

  const href = useMemo(() => {
    // PayPal item names stay in English so the treasurer's records are consistent.
    const fundLabel = getDict("en").donateForm.funds[fund].label;
    const params = new URLSearchParams();
    if (hostedButtonId) {
      params.set("hosted_button_id", hostedButtonId);
    } else {
      params.set("business", business);
      params.set("currency_code", currency);
      params.set("item_name", `${siteName} — ${fundLabel}`);
      params.set("no_recurring", "0");
      if (valid) params.set("amount", String(finalAmount));
    }
    const prefix = lang === "ar" ? "/ar" : "";
    params.set("return", `${siteUrl}${prefix}/donate/thank-you`);
    params.set("cancel_return", `${siteUrl}${prefix}/donate`);
    return `https://www.paypal.com/donate/?${params.toString()}`;
  }, [fund, hostedButtonId, business, currency, siteName, siteUrl, valid, finalAmount, lang]);

  const fmt = (n: number) =>
    new Intl.NumberFormat(intlLocale(lang), { style: "currency", currency, maximumFractionDigits: 0 }).format(n);

  return (
    <div className="card overflow-hidden">
      <div className="space-y-8 p-6 sm:p-8">
        <fieldset>
          <legend className="field-label text-base">{d.chooseCause}</legend>
          <div className="mt-2 grid gap-3">
            {FUNDS.map((f) => {
              const on = fund === f.key;
              return (
                <label
                  key={f.key}
                  className={`flex cursor-pointer items-center gap-4 rounded-2xl border-2 p-4 transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold ${
                    on ? "border-emerald bg-mint/50 ring-4 ring-emerald/10" : "border-linen bg-white hover:border-ink/20"
                  }`}
                >
                  <input type="radio" name="fund" className="sr-only" checked={on} onChange={() => setFund(f.key)} />
                  <span className={`grid size-11 shrink-0 place-items-center rounded-xl transition ${on ? "bg-pine text-gold-light" : "bg-sand text-muted"}`}>
                    <f.icon className="size-5" />
                  </span>
                  <span className="flex-1">
                    <span className="block font-semibold">{d.funds[f.key].label}</span>
                    <span className="block text-sm text-muted">{d.funds[f.key].body}</span>
                  </span>
                  <span className={`size-5 shrink-0 rounded-full border-2 transition ${on ? "border-[6px] border-emerald" : "border-linen"}`} />
                </label>
              );
            })}
          </div>
        </fieldset>

        {!hostedButtonId && (
          <fieldset>
            <legend className="field-label text-base">{d.chooseAmount(currency)}</legend>
            <div className="mt-2 grid grid-cols-3 gap-3 sm:grid-cols-5">
              {AMOUNTS.map((a) => {
                const on = !custom && amount === a;
                return (
                  <button
                    key={a}
                    type="button"
                    onClick={() => {
                      setAmount(a);
                      setCustom("");
                    }}
                    aria-pressed={on}
                    className={`rounded-2xl border-2 py-3.5 text-lg font-semibold transition ${
                      on ? "border-emerald bg-emerald text-white shadow-soft" : "border-linen bg-white hover:border-ink/20"
                    }`}
                  >
                    {fmt(a)}
                  </button>
                );
              })}
              <div className="relative col-span-1 sm:col-span-5">
                <span className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-lg font-semibold text-muted">$</span>
                <input
                  inputMode="decimal"
                  placeholder={d.otherAmount}
                  aria-label={d.otherAmount}
                  value={custom}
                  onChange={(e) => setCustom(e.target.value.replace(/[^\d.]/g, "").slice(0, 8))}
                  className={`field ps-9 text-lg font-semibold ${custom ? "border-emerald ring-4 ring-emerald/10" : ""}`}
                />
              </div>
            </div>
          </fieldset>
        )}
      </div>

      <div className="border-t border-linen bg-sand/60 p-6 sm:p-8">
        {configured ? (
          <a
            href={valid || hostedButtonId ? href : undefined}
            aria-disabled={!valid && !hostedButtonId}
            className={`btn-gold w-full py-4 text-base ${!valid && !hostedButtonId ? "pointer-events-none opacity-50" : ""}`}
          >
            <HeartHandshake className="size-5" />
            {hostedButtonId || !valid ? d.donateWith : d.donateAmount(fmt(finalAmount!))}
          </a>
        ) : (
          <p className="rounded-2xl border border-dashed border-gold/60 bg-gold/10 px-4 py-3 text-center text-sm text-ink/70">
            {d.notConfigured}
          </p>
        )}
        <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-muted">
          <Lock className="size-3.5 shrink-0" /> {d.secure}
        </p>
      </div>
    </div>
  );
}
