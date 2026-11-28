import Link from "next/link";
import { ArrowRight, Clock, MapPin } from "lucide-react";
import { formatEventDate, timeAgo, TYPE_META, type Announcement } from "@/lib/announcements";

export function TypeBadge({ type, className = "" }: { type: Announcement["type"]; className?: string }) {
  const styles = type === "janazah" ? "bg-pine text-gold-light" : "bg-[#f8e3d3] text-[#8a4a3b]";
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${styles} ${className}`}>
      <span className={`size-1.5 rounded-full ${type === "janazah" ? "bg-gold-light" : "bg-rose"}`} />
      {TYPE_META[type].label}
    </span>
  );
}

export function AnnouncementCard({ a }: { a: Announcement }) {
  const when = formatEventDate(a.event_at);
  const isJanazah = a.type === "janazah";
  return (
    <Link
      href={`/announcements/${a.id}`}
      className="group relative flex flex-col overflow-hidden rounded-3xl border border-linen bg-white shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift"
    >
      <div className={`relative h-24 overflow-hidden ${isJanazah ? "bg-pine" : "bg-[#f6dcc4]"}`}>
        <div
          className="pattern-bg absolute inset-0"
          style={isJanazah ? { backgroundImage: "url(/pattern-light.svg)" } : undefined}
        />
        <p
          lang="ar"
          className={`arabic absolute inset-x-0 bottom-2 truncate px-5 text-center text-2xl ${
            isJanazah ? "text-gold-light" : "text-[#8a4a3b]"
          }`}
        >
          {TYPE_META[a.type].arabic}
        </p>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center justify-between gap-3">
          <TypeBadge type={a.type} />
          <span className="text-xs text-muted">{timeAgo(a.created_at)}</span>
        </div>
        <h3 className="mt-4 text-2xl font-semibold leading-snug">{a.person_name}</h3>
        {a.subtitle && <p className="mt-1 text-sm text-muted">{a.subtitle}</p>}
        <dl className="mt-5 space-y-2.5 text-sm">
          {(when || a.event_note) && (
            <div className="flex gap-2.5">
              <Clock className="mt-0.5 size-4 shrink-0 text-gold" />
              <dd>
                {a.event_note && <span className="font-medium">{a.event_note}</span>}
                {a.event_note && when && <span className="text-muted"> · </span>}
                {when && <span className={a.event_note ? "text-muted" : "font-medium"}>{when.full}</span>}
              </dd>
            </div>
          )}
          {a.location && (
            <div className="flex gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-gold" />
              <dd>
                <span className="font-medium">{a.location}</span>
                {a.location_detail && <span className="text-muted"> · {a.location_detail}</span>}
              </dd>
            </div>
          )}
        </dl>
        <span className="mt-6 inline-flex items-center gap-1.5 pt-2 text-sm font-semibold text-emerald">
          {isJanazah ? "Janazah details" : "How to help"}
          <ArrowRight className="size-4 transition group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}
