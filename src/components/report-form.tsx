"use client";

import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { CheckCircle2, HeartPulse, Loader2, Lock, Moon, Phone, Send } from "lucide-react";
import { submitReport, type ReportField } from "@/lib/report-actions";
import type { AnnouncementType } from "@/lib/announcements";
import { useI18n } from "./lang-provider";

type Values = {
  person_name: string;
  subtitle: string;
  event_note: string;
  event_at: string;
  location: string;
  location_detail: string;
  secondary_location: string;
  details: string;
  contact: string;
  submitter_name: string;
  submitter_phone: string;
  submitter_relation: string;
  note: string;
};

const EMPTY: Values = {
  person_name: "", subtitle: "", event_note: "", event_at: "", location: "", location_detail: "",
  secondary_location: "", details: "", contact: "", submitter_name: "", submitter_phone: "", submitter_relation: "", note: "",
};

function formatAsYouType(value: string) {
  if (value.trim().startsWith("+")) return value;
  const d = value.replace(/\D/g, "").replace(/^1/, "").slice(0, 10);
  if (d.length < 4) return d;
  if (d.length < 7) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
}

/** Public form: anyone can tell the admins about a janazah or someone who is sick. An admin approves it before anything is published. */
export function ReportForm() {
  const { lang, t, l } = useI18n();
  const r = t.report;
  const [type, setType] = useState<AnnouncementType | null>(null);
  const [v, setV] = useState<Values>(EMPTY);
  const [permission, setPermission] = useState(false);
  const [website, setWebsite] = useState("");
  const [error, setError] = useState<{ msg: string; field?: ReportField } | null>(null);
  const [done, setDone] = useState<{ masked: string; type: AnnouncementType } | null>(null);
  const [pending, start] = useTransition();
  const top = useRef<HTMLDivElement>(null);

  const set = (k: keyof Values) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setV((p) => ({ ...p, [k]: k === "submitter_phone" ? formatAsYouType(e.target.value) : e.target.value }));

  function submit() {
    setError(null);
    start(async () => {
      const res = await submitReport({ ...v, type, permission, website, lang });
      if (!res.ok) {
        setError({ msg: res.error, field: res.field });
        if (res.field) document.getElementById(res.field === "type" ? "report-type" : res.field)?.focus();
        return;
      }
      setDone({ masked: res.masked, type: type! });
      setTimeout(() => top.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 30);
    });
  }

  if (done) {
    return (
      <div ref={top} className="card scroll-mt-24 overflow-hidden">
        <div className="relative bg-pine px-6 py-10 text-center text-sand sm:px-10">
          <div className="pattern-bg absolute inset-0" style={{ backgroundImage: "url(/pattern-light.svg)" }} />
          <span className="relative mx-auto grid size-16 place-items-center rounded-full bg-gold-light/15 text-gold-light ring-1 ring-gold-light/30">
            <CheckCircle2 className="size-8" />
          </span>
          <h2 className="relative mt-5 text-3xl font-medium">{r.doneTitle}</h2>
          {done.type === "janazah" && (
            <p lang="ar" className="arabic relative mt-3 text-xl text-gold-light">إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ</p>
          )}
        </div>
        <div className="p-6 text-center sm:p-8">
          <p className="mx-auto max-w-md leading-relaxed text-ink/80">
            {r.doneBody[0]}
            <bdi dir="ltr" className="font-semibold whitespace-nowrap">{done.masked}</bdi>
            {r.doneBody[1]}
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href={l("/announcements")} className="btn-primary">{r.seeAnnouncements}</Link>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => {
                setDone(null);
                setType(null);
                setV((p) => ({ ...EMPTY, submitter_name: p.submitter_name, submitter_phone: p.submitter_phone, submitter_relation: "" }));
                setPermission(false);
              }}
            >
              {r.another}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isJanazah = type === "janazah";
  const err = (f: ReportField) => (error?.field === f ? error.msg : undefined);

  return (
    <div ref={top} className="scroll-mt-24">
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      noValidate
      className="card relative overflow-hidden"
    >
      {/* never shown to people; bots fill it in */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 overflow-hidden">
        <label>
          Website <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </label>
      </div>

      <fieldset className="p-6 sm:p-8">
        <legend className="sr-only">{r.typeLegend}</legend>
        <p className="text-lg font-semibold" aria-hidden="true">{r.typeLegend}</p>
        <div id="report-type" tabIndex={-1} role="radiogroup" aria-label={r.typeLegend} className="mt-4 grid gap-3 outline-none sm:grid-cols-2">
          {(
            [
              { key: "janazah", title: r.janazah, body: r.janazahBody, Icon: Moon, on: "border-emerald bg-mint/60", iconOn: "bg-pine text-gold-light" },
              { key: "sick", title: r.sick, body: r.sickBody, Icon: HeartPulse, on: "border-rose bg-[#fbeee6]", iconOn: "bg-rose text-white" },
            ] as const
          ).map((o) => {
            const active = type === o.key;
            return (
              <button
                type="button"
                key={o.key}
                role="radio"
                aria-checked={active}
                onClick={() => {
                  setType(o.key);
                  if (error?.field === "type") setError(null);
                }}
                className={`flex items-center gap-3.5 rounded-2xl border-2 p-4 text-start transition ${
                  active ? o.on : "border-linen bg-white hover:border-ink/20"
                }`}
              >
                <span className={`grid size-12 shrink-0 place-items-center rounded-xl transition ${active ? o.iconOn : "bg-sand text-muted"}`}>
                  <o.Icon className="size-6" />
                </span>
                <span>
                  <span className="block font-semibold">{o.title}</span>
                  <span className="block text-sm text-muted">{o.body}</span>
                </span>
              </button>
            );
          })}
        </div>
        {err("type") && <p className="mt-2 text-sm text-[#8a3b33]">{err("type")}</p>}
      </fieldset>

      {type && (
        <div key={type} className="animate-rise motion-reduce:animate-none">
          <Section title={r.aboutTitle[type]}>
            <Field id="person_name" label={r.name[type]} required error={err("person_name")} hint={isJanazah ? undefined : r.privacyHint}>
              <input id="person_name" className="field" value={v.person_name} onChange={set("person_name")} placeholder={r.namePh[type]} maxLength={200} required />
            </Field>
            <Field id="subtitle" label={r.relation} optional={r.optional}>
              <input id="subtitle" className="field" value={v.subtitle} onChange={set("subtitle")} placeholder={r.relationPh} maxLength={200} />
            </Field>
          </Section>

          <Section title={r.whenWhereTitle} hint={r.whenWhereHint}>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="event_note" label={isJanazah ? r.prayerTime : r.visiting} optional={r.optional}>
                <input id="event_note" className="field" value={v.event_note} onChange={set("event_note")} placeholder={isJanazah ? r.prayerTimePh : r.visitingPh} maxLength={200} />
              </Field>
              <Field id="event_at" label={isJanazah ? r.date : r.dateSick} optional={r.optional}>
                <input id="event_at" type="datetime-local" dir="ltr" className="field rtl:text-right" value={v.event_at} onChange={set("event_at")} />
              </Field>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id="location" label={isJanazah ? r.masjid : r.hospital} optional={r.optional}>
                <input id="location" className="field" value={v.location} onChange={set("location")} placeholder={isJanazah ? r.masjidPh : r.hospitalPh} maxLength={200} />
              </Field>
              <Field id="location_detail" label={isJanazah ? r.address : r.room} optional={r.optional}>
                <input id="location_detail" className="field" value={v.location_detail} onChange={set("location_detail")} placeholder={isJanazah ? r.addressPh : r.roomPh} maxLength={200} />
              </Field>
            </div>
            {isJanazah && (
              <Field id="secondary_location" label={r.burial} optional={r.optional}>
                <input id="secondary_location" className="field" value={v.secondary_location} onChange={set("secondary_location")} placeholder={r.burialPh} maxLength={200} />
              </Field>
            )}
            <Field id="details" label={r.details} optional={r.optional}>
              <textarea id="details" rows={3} className="field" value={v.details} onChange={set("details")} placeholder={r.detailsPh[type]} maxLength={2000} />
            </Field>
            <Field id="contact" label={r.contact} optional={r.optional}>
              <input id="contact" className="field" value={v.contact} onChange={set("contact")} placeholder={r.contactPh} maxLength={200} />
            </Field>
          </Section>

          <section className="border-t border-linen bg-sand/50 p-6 sm:p-8">
            <h3 className="flex items-center gap-2 text-lg font-semibold">
              <Lock className="size-4 text-gold-deep" /> {r.youTitle}
            </h3>
            <p className="mt-1 text-sm text-muted">{r.youHint}</p>
            <div className="mt-5 space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field id="submitter_name" label={r.yourName} required error={err("submitter_name")}>
                  <input id="submitter_name" autoComplete="name" className="field" value={v.submitter_name} onChange={set("submitter_name")} maxLength={200} required />
                </Field>
                <Field id="submitter_phone" label={r.yourPhone} required error={err("submitter_phone")}>
                  <div className="relative" dir="ltr">
                    <Phone className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" />
                    <input
                      id="submitter_phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      dir="ltr"
                      placeholder="(902) 555-1234"
                      className="field pl-12"
                      value={v.submitter_phone}
                      onChange={set("submitter_phone")}
                      required
                    />
                  </div>
                </Field>
              </div>
              <Field id="submitter_relation" label={r.yourRelation} optional={r.optional}>
                <input id="submitter_relation" className="field" value={v.submitter_relation} onChange={set("submitter_relation")} placeholder={r.yourRelationPh} maxLength={200} />
              </Field>
              <Field id="note" label={r.note} optional={r.optional}>
                <textarea id="note" rows={2} className="field" value={v.note} onChange={set("note")} placeholder={r.notePh} maxLength={2000} />
              </Field>

              <label
                className={`flex cursor-pointer gap-3 rounded-2xl border bg-white p-4 text-sm leading-relaxed transition ${
                  error?.field === "permission" ? "border-rose ring-4 ring-rose/15" : "border-linen hover:border-jade/40"
                }`}
              >
                <input
                  id="permission"
                  type="checkbox"
                  checked={permission}
                  onChange={(e) => setPermission(e.target.checked)}
                  className="mt-0.5 size-5 shrink-0 accent-emerald"
                />
                <span className="font-medium text-ink/85">
                  {r.permission} <span className="text-rose" aria-hidden="true">*</span>
                </span>
              </label>

              {error && (!error.field || error.field === "permission") && (
                <p role="alert" className="rounded-2xl bg-rose/10 px-4 py-3 text-sm text-[#8a3b33]">{error.msg}</p>
              )}

              <button type="submit" disabled={pending} className="btn-primary w-full py-4 text-base">
                {pending ? <Loader2 className="size-5 animate-spin" /> : <Send className="size-5 rtl:-scale-x-100" />}
                {pending ? r.sending : r.submit}
              </button>
            </div>
          </section>
        </div>
      )}
    </form>
    </div>
  );
}

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-linen p-6 sm:p-8">
      <h3 className="text-lg font-semibold">{title}</h3>
      {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
      <div className="mt-5 space-y-5">{children}</div>
    </section>
  );
}

function Field({
  id, label, required, optional, hint, error, children,
}: {
  id: string;
  label: string;
  required?: boolean;
  optional?: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={error ? "[&_.field]:border-rose [&_.field]:ring-4 [&_.field]:ring-rose/15" : ""}>
      <label htmlFor={id} className="field-label">
        {label}
        {required && <span className="text-rose" aria-hidden="true"> *</span>}
        {optional && <span className="font-normal text-muted"> · {optional}</span>}
      </label>
      {children}
      {error ? <p className="mt-1.5 text-sm text-[#8a3b33]">{error}</p> : hint ? <p className="hint">{hint}</p> : null}
    </div>
  );
}
