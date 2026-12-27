"use client";

import { useMemo, useState } from "react";
import { useFormStatus } from "react-dom";
import { HeartPulse, Loader2, Moon, RotateCcw, Save, Send } from "lucide-react";
import { defaultSms, LINK_TOKEN, smsSegments, toGsm, type AnnouncementType, type Audience, type RecipientCounts } from "@/lib/announcements";
import { site } from "@/lib/config";

type Values = {
  type: AnnouncementType;
  audience: Audience;
  person_name: string;
  subtitle: string;
  event_at: string;
  event_note: string;
  location: string;
  location_detail: string;
  secondary_location: string;
  details: string;
  contact: string;
  sms_body: string;
};

const EMPTY: Omit<Values, "type"> = {
  audience: "all",
  person_name: "", subtitle: "", event_at: "", event_note: "", location: "",
  location_detail: "", secondary_location: "", details: "", contact: "", sms_body: "",
};

const AUDIENCES: { key: Audience; label: string; who: string }[] = [
  { key: "all", label: "Everyone", who: "" },
  { key: "male", label: "Brothers", who: "male " },
  { key: "female", label: "Sisters", who: "female " },
];

const LABELS: Record<AnnouncementType, Record<string, { label: string; placeholder: string; hint?: string }>> = {
  janazah: {
    person_name: { label: "Name of the deceased", placeholder: "Br. Abdullah Rahman" },
    subtitle: { label: "Relation (optional)", placeholder: "Father of Br. Yusuf Rahman" },
    event_note: { label: "Prayer timing", placeholder: "After Dhuhr prayer", hint: "e.g. “After Jumu‘ah” or “After ‘Asr”" },
    event_at: { label: "Date & approximate time", placeholder: "" },
    location: { label: "Masjid", placeholder: "Ummah Masjid" },
    location_detail: { label: "Address", placeholder: "2510 Barrington St, Halifax" },
    secondary_location: { label: "Burial location (optional)", placeholder: "Muslim section, Fairview Cemetery" },
    details: { label: "More details (optional)", placeholder: "Condolences can be offered at the family home after the burial…" },
    contact: { label: "Family contact (optional)", placeholder: "Br. Yusuf · (902) 555-0101" },
  },
  sick: {
    person_name: { label: "Name", placeholder: "Sr. Fatima Ali", hint: "If the family prefers privacy, use e.g. “An elder sister in our community”." },
    subtitle: { label: "Relation (optional)", placeholder: "Mother of Br. Omar Ali" },
    event_note: { label: "Visiting hours", placeholder: "Daily, 11 AM – 8 PM" },
    event_at: { label: "Specific date & time (optional)", placeholder: "", hint: "Only if there’s a set time, e.g. a group visit." },
    location: { label: "Hospital or location", placeholder: "Halifax Infirmary (QEII)" },
    location_detail: { label: "Unit / room", placeholder: "Unit 5.2, Room 14" },
    secondary_location: { label: "", placeholder: "" },
    details: { label: "How people can help (optional)", placeholder: "The family would welcome meals and rides to the hospital…" },
    contact: { label: "Family contact (optional)", placeholder: "Br. Omar · (902) 555-0102" },
  },
};

export function AnnouncementForm({
  action,
  initial,
  counts,
  mode,
  alreadyNotified,
}: {
  action: (formData: FormData) => Promise<void>;
  initial?: Partial<Values> & { type: AnnouncementType };
  counts: RecipientCounts;
  mode: "create" | "edit";
  alreadyNotified?: boolean;
}) {
  const [v, setV] = useState<Values>({ ...EMPTY, ...initial, type: initial?.type ?? "janazah" } as Values);
  const [customSms, setCustomSms] = useState(Boolean(initial?.sms_body));
  const [send, setSend] = useState(mode === "create");
  const labels = LABELS[v.type];

  const autoSms = useMemo(() => defaultSms({ ...v, event_at: v.event_at || null } as never), [v]);
  const sms = customSms ? v.sms_body : autoSms;
  const preview = toGsm(sms.split(LINK_TOKEN).join(`${site.url}/announcements/123`));
  const seg = smsSegments(preview);
  const count = counts[v.type];
  const recipients = count[v.audience];
  const unknownGender = Math.max(0, count.all - count.male - count.female);
  const who = AUDIENCES.find((a) => a.key === v.audience)!.who;

  const set = (k: keyof Values) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setV((prev) => ({ ...prev, [k]: e.target.value }));

  function field(k: Exclude<keyof Values, "type" | "audience" | "sms_body">, opts: { required?: boolean; textarea?: boolean; type?: string } = {}) {
    const meta = labels[k];
    if (!meta?.label) return null;
    const common = {
      id: k,
      name: k,
      value: v[k],
      onChange: set(k),
      placeholder: meta.placeholder,
      required: opts.required,
      className: "field",
    };
    return (
      <div>
        <label htmlFor={k} className="field-label">
          {meta.label} {opts.required && <span className="text-rose">*</span>}
        </label>
        {opts.textarea ? <textarea rows={4} {...common} /> : <input type={opts.type ?? "text"} {...common} />}
        {meta.hint && <p className="hint">{meta.hint}</p>}
      </div>
    );
  }

  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (send && !window.confirm(`Send this text to ${recipients} ${who}subscriber${recipients === 1 ? "" : "s"} now?`)) {
          e.preventDefault();
        }
      }}
      className="grid gap-8 lg:grid-cols-[1.35fr_1fr]"
    >
      <input type="hidden" name="type" value={v.type} />
      <input type="hidden" name="audience" value={v.audience} />
      <input type="hidden" name="sms_body" value={customSms ? v.sms_body : ""} />

      <div className="space-y-6">
        {/* type */}
        <div className="card p-6">
          <p className="field-label">Type of announcement</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {(
              [
                { key: "janazah", title: "Janazah", body: "Someone has passed away", icon: Moon, on: "border-emerald bg-mint/60", iconOn: "bg-pine text-gold-light" },
                { key: "sick", title: "Visit the sick", body: "Someone is unwell", icon: HeartPulse, on: "border-rose bg-[#fbeee6]", iconOn: "bg-rose text-white" },
              ] as const
            ).map((t) => {
              const active = v.type === t.key;
              return (
                <button
                  type="button"
                  key={t.key}
                  onClick={() => setV((p) => ({ ...p, type: t.key }))}
                  aria-pressed={active}
                  className={`flex items-center gap-3 rounded-2xl border-2 p-4 text-left transition ${active ? t.on : "border-linen bg-white hover:border-ink/20"}`}
                >
                  <span className={`grid size-11 place-items-center rounded-xl ${active ? t.iconOn : "bg-sand text-muted"}`}>
                    <t.icon className="size-5" />
                  </span>
                  <span>
                    <span className="block font-semibold">{t.title}</span>
                    <span className="block text-sm text-muted">{t.body}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="card space-y-5 p-6">
          <h2 className="text-lg font-semibold">Who</h2>
          {field("person_name", { required: true })}
          {field("subtitle")}
        </div>

        <div className="card space-y-5 p-6">
          <h2 className="text-lg font-semibold">When &amp; where</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            {field("event_note")}
            {field("event_at", { type: "datetime-local" })}
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {field("location")}
            {field("location_detail")}
          </div>
          {v.type === "janazah" && field("secondary_location")}
        </div>

        <div className="card space-y-5 p-6">
          <h2 className="text-lg font-semibold">More information</h2>
          {field("details", { textarea: true })}
          {field("contact")}
        </div>
      </div>

      {/* SMS preview */}
      <div className="lg:sticky lg:top-24 lg:self-start">
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-linen px-6 py-4">
            <h2 className="font-semibold">Text message</h2>
            <span className="text-xs text-muted">
              {seg.length} chars · {seg.segments} SMS{seg.unicode ? " · unicode" : ""}
            </span>
          </div>

          <div className="bg-[linear-gradient(180deg,#eef3f0,#e4ece8)] px-6 py-6">
            <div className="mx-auto w-full max-w-[320px] rounded-[2.4rem] bg-ink p-2.5 shadow-lift ring-1 ring-black/5">
              <div className="overflow-hidden rounded-[1.95rem] bg-white">
                {/* notch */}
                <div className="flex justify-center pt-2.5">
                  <span className="h-5 w-20 rounded-full bg-ink" />
                </div>
                {/* conversation header */}
                <div className="flex flex-col items-center border-b border-black/5 pb-3 pt-2">
                  <span className="grid size-9 place-items-center rounded-full bg-pine text-sm font-semibold text-sand">
                    {site.name.charAt(0)}
                  </span>
                  <span className="mt-1 text-[11px] font-semibold text-ink">{site.name}</span>
                </div>
                {/* message */}
                <div className="px-4 pb-6 pt-4">
                  <p className="mb-2.5 text-center text-[10px] font-medium text-muted">Text Message · Now</p>
                  <div className="max-w-[92%] whitespace-pre-line rounded-[1.25rem] rounded-bl-md bg-[#e9e9eb] px-4 py-3 text-[13.5px] leading-[1.45] text-black [overflow-wrap:anywhere]">
                    {preview ? <SmsLinks text={preview} /> : "…"}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4 p-6">
            {customSms ? (
              <>
                <textarea
                  rows={8}
                  value={v.sms_body}
                  onChange={set("sms_body")}
                  className="field font-mono text-sm"
                  aria-label="Custom text message"
                />
                <div className="flex items-center justify-between">
                  <p className="hint mt-0">
                    <code>{LINK_TOKEN}</code> becomes the announcement link.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setCustomSms(false);
                      setV((p) => ({ ...p, sms_body: "" }));
                    }}
                    className="inline-flex items-center gap-1 text-sm font-medium text-emerald"
                  >
                    <RotateCcw className="size-3.5" /> Use automatic text
                  </button>
                </div>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setCustomSms(true);
                  setV((p) => ({ ...p, sms_body: autoSms }));
                }}
                className="text-sm font-medium text-emerald hover:underline"
              >
                Edit the message text
              </button>
            )}

            <div role="group" aria-labelledby="audience-label">
              <p id="audience-label" className="field-label">Who gets the text</p>
              <div className="grid grid-cols-3 gap-2">
                {AUDIENCES.map((a) => (
                  <button
                    type="button"
                    key={a.key}
                    onClick={() => setV((p) => ({ ...p, audience: a.key }))}
                    aria-pressed={v.audience === a.key}
                    className={`rounded-xl border-2 px-2 py-2 text-sm transition ${v.audience === a.key ? "border-emerald bg-mint/60" : "border-linen bg-white hover:border-ink/20"}`}
                  >
                    <span className="block font-semibold">{a.label}</span>
                    <span className="block text-xs text-muted">{count[a.key]}</span>
                  </button>
                ))}
              </div>
              {v.audience !== "all" && (
                <p className="hint">
                  {unknownGender > 0 &&
                    `${unknownGender} subscriber${unknownGender === 1 ? " has" : "s have"} no gender saved and won’t get this text. `}
                  The announcement still shows to everyone on the website.
                </p>
              )}
            </div>

            <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-linen bg-sand/60 p-4">
              <input
                type="checkbox"
                name="send"
                checked={send}
                onChange={(e) => setSend(e.target.checked)}
                className="mt-0.5 size-5 accent-emerald"
              />
              <span className="text-sm">
                <span className="block font-semibold">
                  {alreadyNotified ? "Text subscribers again" : "Text subscribers now"}
                </span>
                <span className="text-muted">
                  {recipients} {who}{v.type === "janazah" ? "janazah" : "sick-visit"} subscriber{recipients === 1 ? "" : "s"} will
                  receive this message.
                </span>
              </span>
            </label>

            <SubmitButton send={send} recipients={recipients} mode={mode} />
          </div>
        </div>
      </div>
    </form>
  );
}

function SubmitButton({ send, recipients, mode }: { send: boolean; recipients: number; mode: "create" | "edit" }) {
  const { pending } = useFormStatus();
  return (
    <button className={`${send ? "btn-gold" : "btn-primary"} w-full py-4 text-base`} disabled={pending}>
      {pending ? <Loader2 className="size-5 animate-spin" /> : send ? <Send className="size-5" /> : <Save className="size-5" />}
      {pending
        ? send ? "Sending texts…" : "Saving…"
        : send
          ? `${mode === "create" ? "Publish" : "Save"} & text ${recipients}`
          : mode === "create" ? "Publish without texting" : "Save changes"}
    </button>
  );
}

/** Shows links in the SMS preview the way phones do: blue and underlined, wrapping instead of overflowing. */
function SmsLinks({ text }: { text: string }) {
  return (
    <>
      {text.split(/(https?:\/\/\S+)/g).map((part, i) =>
        i % 2 ? (
          <span key={i} className="text-[#0a66d8] underline decoration-[#0a66d8]/40 underline-offset-2">
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  );
}
