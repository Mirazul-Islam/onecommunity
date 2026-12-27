"use client";

import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, HeartPulse, Loader2, Moon, Phone, ShieldCheck } from "lucide-react";
import { requestCode, verifyCode } from "@/lib/verification";
import type { Gender } from "@/lib/announcements";
import { useI18n } from "./lang-provider";

type Mode = "subscribe" | "unsubscribe";
type Step = "details" | "code" | "done";

function formatAsYouType(value: string) {
  if (value.trim().startsWith("+")) return value;
  const d = value.replace(/\D/g, "").replace(/^1/, "").slice(0, 10);
  if (d.length < 4) return d;
  if (d.length < 7) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
}

export function PhoneFlow({ mode }: { mode: Mode }) {
  const { lang, t, l } = useI18n();
  const f = t.flow;
  const [step, setStep] = useState<Step>("details");
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [gender, setGender] = useState<Gender | "">("");
  const [janazah, setJanazah] = useState(true);
  const [sick, setSick] = useState(true);
  const [consent, setConsent] = useState(false);
  const [code, setCode] = useState("");
  const [masked, setMasked] = useState("");
  const [devCode, setDevCode] = useState<string | undefined>();
  const [error, setError] = useState<{ msg: string; field?: string } | null>(null);
  const [doneMsg, setDoneMsg] = useState("");
  const [pending, start] = useTransition();
  const codeRef = useRef<HTMLInputElement>(null);

  function sendCode() {
    setError(null);
    start(async () => {
      const res = await requestCode({ phone, purpose: mode, name, gender, janazah, sick, consent, lang });
      if (!res.ok) return setError({ msg: res.error, field: res.field });
      setMasked(res.masked);
      setDevCode(res.devCode);
      setCode("");
      setStep("code");
      setTimeout(() => codeRef.current?.focus(), 50);
    });
  }

  function confirm(value = code) {
    setError(null);
    start(async () => {
      const res = await verifyCode({ phone, code: value, purpose: mode, lang });
      if (!res.ok) return setError({ msg: res.error });
      setDoneMsg(res.message);
      setStep("done");
    });
  }

  const steps = f.steps;
  const stepIndex = step === "details" ? 0 : step === "code" ? 1 : 2;

  return (
    <div className="card overflow-hidden">
      {/* progress */}
      <ol className="flex border-b border-linen bg-sand/60 text-xs font-medium">
        {steps.map((label, i) => (
          <li
            key={label}
            className={`flex flex-1 items-center justify-center gap-2 py-3.5 transition ${
              i <= stepIndex ? "text-emerald" : "text-muted"
            }`}
          >
            <span
              className={`grid size-5 place-items-center rounded-full text-[10px] ${
                i < stepIndex ? "bg-emerald text-white" : i === stepIndex ? "bg-emerald/15 text-emerald ring-1 ring-emerald" : "bg-linen"
              }`}
            >
              {i < stepIndex ? "✓" : i + 1}
            </span>
            <span className="hidden sm:inline">{mode === "unsubscribe" && i === 0 ? f.yourNumber : label}</span>
          </li>
        ))}
      </ol>

      <div className="p-6 sm:p-8">
        {step === "details" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendCode();
            }}
            className="space-y-6"
            noValidate
          >
            {mode === "subscribe" && (
              <div>
                <label htmlFor="name" className="field-label">
                  {f.name} <span className="text-rose" aria-hidden="true">*</span>
                </label>
                <input
                  id="name"
                  autoComplete="name"
                  placeholder={f.namePlaceholder}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={`field ${error?.field === "name" ? "border-rose ring-4 ring-rose/15" : ""}`}
                  aria-invalid={error?.field === "name"}
                  aria-describedby={error?.field === "name" ? "name-error" : undefined}
                  maxLength={80}
                  required
                />
                {error?.field === "name" && (
                  <p id="name-error" className="mt-1.5 text-sm text-[#8a3b33]">{error.msg}</p>
                )}
              </div>
            )}

            <div>
              <label htmlFor="phone" className="field-label">
                {f.phone} <span className="text-rose" aria-hidden="true">*</span>
              </label>
              <div className="relative" dir="ltr">
                <Phone className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" />
                <input
                  id="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="(902) 555-1234"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(formatAsYouType(e.target.value))}
                  className={`field pl-12 text-lg tracking-wide ${error?.field === "phone" ? "border-rose ring-4 ring-rose/15" : ""}`}
                  aria-invalid={error?.field === "phone"}
                  aria-describedby="phone-hint"
                  required
                />
              </div>
              <p id="phone-hint" className="hint">{f.phoneHint}</p>
            </div>

            {mode === "subscribe" && (
              <>
                <fieldset aria-describedby={error?.field === "gender" ? "gender-error" : "gender-hint"}>
                  <legend className="field-label">
                    {f.gender} <span className="text-rose" aria-hidden="true">*</span>
                  </legend>
                  <div className="grid grid-cols-2 gap-3">
                    {(
                      [
                        { key: "male", title: f.male, body: f.maleBody },
                        { key: "female", title: f.female, body: f.femaleBody },
                      ] as const
                    ).map((g) => (
                      <label
                        key={g.key}
                        className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 p-4 transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold ${
                          gender === g.key
                            ? "border-emerald bg-mint/60 ring-4 ring-emerald/10"
                            : error?.field === "gender" ? "border-rose bg-white" : "border-linen bg-white hover:border-ink/20"
                        }`}
                      >
                        <input
                          type="radio"
                          name="gender"
                          value={g.key}
                          checked={gender === g.key}
                          onChange={() => {
                            setGender(g.key);
                            if (error?.field === "gender") setError(null);
                          }}
                          className="size-5 shrink-0 accent-emerald"
                          required
                        />
                        <span>
                          <span className="block font-semibold">{g.title}</span>
                          <span className="block text-sm text-muted">{g.body}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                  {error?.field === "gender" ? (
                    <p id="gender-error" role="alert" className="mt-1.5 text-sm text-[#8a3b33]">{error.msg}</p>
                  ) : (
                    <p id="gender-hint" className="hint">{f.genderHint}</p>
                  )}
                </fieldset>

                <fieldset>
                  <legend className="field-label">{f.notifyAbout}</legend>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <PrefTile
                      checked={janazah}
                      onChange={setJanazah}
                      icon={<Moon className="size-5" />}
                      title={f.janazah}
                      body={f.janazahBody}
                      tone="pine"
                    />
                    <PrefTile
                      checked={sick}
                      onChange={setSick}
                      icon={<HeartPulse className="size-5" />}
                      title={f.sick}
                      body={f.sickBody}
                      tone="rose"
                    />
                  </div>
                  {error?.field === "prefs" && <p className="mt-2 text-sm text-rose">{error.msg}</p>}
                </fieldset>

                <label className={`flex cursor-pointer gap-3 rounded-2xl border p-4 text-sm leading-relaxed transition ${error?.field === "consent" ? "border-rose bg-rose/5" : "border-linen bg-sand/50 hover:border-jade/40"}`}>
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-0.5 size-5 shrink-0 accent-emerald"
                  />
                  <span className="text-ink/80">
                    {f.consentBefore}
                    <strong dir="ltr">STOP</strong>
                    {f.consentAfter}
                  </span>
                </label>
              </>
            )}

            {error && !["prefs", "name", "gender"].includes(error.field ?? "") && (
              <p role="alert" className="rounded-2xl bg-rose/10 px-4 py-3 text-sm text-[#8a3b33]">{error.msg}</p>
            )}

            <button type="submit" disabled={pending} className="btn-primary w-full py-4 text-base">
              {pending ? <Loader2 className="size-5 animate-spin" /> : <ShieldCheck className="size-5" />}
              {pending ? f.sending : f.sendCode}
            </button>
            {mode === "subscribe" ? (
              <p className="text-center text-xs text-muted">
                {f.alreadySubscribed}{" "}
                <Link href={l("/unsubscribe")} className="underline hover:text-ink">{f.unsubscribeLink}</Link>
              </p>
            ) : (
              <p className="text-center text-xs text-muted">{f.tipStop}</p>
            )}
          </form>
        )}

        {step === "code" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              confirm();
            }}
            className="space-y-6"
          >
            <div className="text-center">
              <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-mint text-emerald">
                <ShieldCheck className="size-7" />
              </span>
              <h2 className="mt-4 text-2xl font-medium">{f.checkMessages}</h2>
              <p className="mt-1 text-muted">
                {f.sentTo} <strong dir="ltr" className="inline-block text-ink">{masked}</strong>
              </p>
            </div>
            <input
              ref={codeRef}
              aria-label={f.codeLabel}
              dir="ltr"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]*"
              maxLength={6}
              value={code}
              onChange={(e) => {
                const v = e.target.value.replace(/\D/g, "").slice(0, 6);
                setCode(v);
                if (v.length === 6) confirm(v);
              }}
              placeholder="••••••"
              className="field py-4 text-center font-mono text-3xl tracking-[0.6em]"
            />
            {devCode && (
              <p className="rounded-2xl border border-dashed border-gold/60 bg-gold/10 px-4 py-2.5 text-center text-xs text-ink/70">
                {f.devMode} <strong className="font-mono text-ink">{devCode}</strong>
              </p>
            )}
            {error && (
              <p role="alert" className="rounded-2xl bg-rose/10 px-4 py-3 text-sm text-[#8a3b33]">{error.msg}</p>
            )}
            <button type="submit" disabled={pending || code.length !== 6} className="btn-primary w-full py-4 text-base">
              {pending ? <Loader2 className="size-5 animate-spin" /> : <ArrowRight className="size-5 rtl:rotate-180" />}
              {mode === "subscribe" ? f.confirmSubscribe : f.confirmUnsubscribe}
            </button>
            <div className="flex items-center justify-between text-sm">
              <button type="button" onClick={() => { setStep("details"); setError(null); }} className="inline-flex items-center gap-1 text-muted hover:text-ink">
                <ArrowLeft className="size-4 rtl:rotate-180" /> {f.changeNumber}
              </button>
              <button type="button" onClick={sendCode} disabled={pending} className="font-medium text-emerald hover:underline">
                {f.resend}
              </button>
            </div>
          </form>
        )}

        {step === "done" && (
          <div className="py-6 text-center animate-rise">
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-mint text-emerald">
              <CheckCircle2 className="size-9" />
            </span>
            <h2 className="mt-5 text-3xl font-medium">
              {mode === "subscribe" ? f.doneSubscribe : f.doneUnsubscribe}
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-muted">{doneMsg}</p>
            {mode === "subscribe" && lang === "en" && (
              <p lang="ar" className="arabic mt-6 text-2xl text-gold-deep">جَزَاكَ اللَّهُ خَيْرًا</p>
            )}
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href={l("/")} className="btn-ghost">{t.common.backHome}</Link>
              {mode === "subscribe" ? (
                <Link href={l("/guidance")} className="btn-primary">{f.readEtiquette}</Link>
              ) : (
                <Link href={l("/subscribe")} className="btn-primary">{f.resubscribe}</Link>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function PrefTile({
  checked,
  onChange,
  icon,
  title,
  body,
  tone,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  icon: React.ReactNode;
  title: string;
  body: string;
  tone: "pine" | "rose";
}) {
  const on = tone === "pine" ? "border-emerald bg-mint/60 ring-4 ring-emerald/10" : "border-rose bg-[#fbeee6] ring-4 ring-rose/10";
  const iconOn = tone === "pine" ? "bg-pine text-gold-light" : "bg-rose text-white";
  return (
    <label className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold ${checked ? on : "border-linen bg-white hover:border-ink/20"}`}>
      <input type="checkbox" className="sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className={`grid size-10 shrink-0 place-items-center rounded-xl transition ${checked ? iconOn : "bg-sand text-muted"}`}>{icon}</span>
      <span className="flex-1">
        <span className="block font-semibold">{title}</span>
        <span className="block text-sm text-muted">{body}</span>
      </span>
      <span className={`mt-1 grid size-5 shrink-0 place-items-center rounded-md border-2 text-[11px] font-bold transition ${checked ? "border-emerald bg-emerald text-white" : "border-linen"}`}>
        {checked ? "✓" : ""}
      </span>
    </label>
  );
}
