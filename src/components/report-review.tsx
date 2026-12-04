import Link from "next/link";
import { ArrowLeft, CheckCircle2, ExternalLink, MessageSquare, Phone, RotateCcw, ShieldCheck, Trash2, XCircle } from "lucide-react";
import { AnnouncementForm } from "@/components/announcement-form";
import { ConfirmButton } from "@/components/confirm-button";
import { TypeBadge } from "@/components/announcement-card";
import { ReportStatusPill } from "@/components/report-status";
import { approveReport, deleteReport, setReportStatus } from "@/lib/admin-actions";
import type { Report } from "@/lib/data";
import { timeAgo } from "@/lib/announcements";
import { formatPhone } from "@/lib/phone";

/** Admin review screen for one report sent in by the public. */
export function ReportReview({ r, stats }: { r: Report; stats: { janazah: number; sick: number } }) {
  const approve = approveReport.bind(null, r.id);
  const dismiss = setReportStatus.bind(null, r.id, "dismissed");
  const reopen = setReportStatus.bind(null, r.id, "pending");
  const remove = deleteReport.bind(null, r.id);

  return (
    <div>
      <Link href="/admin/reports" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> Reports
      </Link>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <TypeBadge type={r.type} />
            <ReportStatusPill status={r.status} />
          </div>
          <h1 className="mt-3 text-3xl font-medium sm:text-4xl" dir="auto">{r.person_name}</h1>
          <p className="mt-1 text-sm text-muted">
            Sent {timeAgo(r.created_at)} from the {r.lang === "ar" ? "Arabic" : "English"} site
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {r.status === "pending" && (
            <form action={dismiss}>
              <button className="btn-ghost py-2"><XCircle className="size-4" /> Dismiss</button>
            </form>
          )}
          {r.status === "dismissed" && (
            <form action={reopen}>
              <button className="btn-ghost py-2"><RotateCcw className="size-4" /> Move back to review</button>
            </form>
          )}
          <form action={remove}>
            <ConfirmButton message="Delete this report permanently? This also removes the sender’s phone number." className="btn-ghost py-2 text-[#8a3b33]">
              <Trash2 className="size-4" /> Delete
            </ConfirmButton>
          </form>
        </div>
      </div>

      {/* who sent it */}
      <div className="card mt-6 grid gap-6 p-6 md:grid-cols-[1fr_auto] md:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold-deep">Sent by</p>
          <p className="mt-1 text-lg font-semibold">
            <span dir="auto">{r.submitter_name}</span>
            {r.submitter_relation && <span className="font-normal text-muted"> · <span dir="auto">{r.submitter_relation}</span></span>}
          </p>
          <p className="font-medium text-ink/80" dir="ltr">{formatPhone(r.submitter_phone)}</p>
          {r.note && (
            <blockquote className="mt-4 whitespace-pre-line rounded-2xl border-s-4 border-gold bg-gold/10 px-4 py-3 text-sm" dir="auto">
              {r.note}
            </blockquote>
          )}
          <p className="mt-4 flex items-center gap-2 text-sm text-muted">
            <ShieldCheck className="size-4 text-emerald" /> They confirmed the family is okay with this being shared.
          </p>
        </div>
        <div className="flex gap-2 md:flex-col">
          <a href={`tel:${r.submitter_phone}`} className="btn-primary py-2.5"><Phone className="size-4" /> Call</a>
          <a href={`sms:${r.submitter_phone}`} className="btn-ghost py-2.5"><MessageSquare className="size-4" /> Text</a>
        </div>
      </div>

      {r.status === "approved" && r.announcement_id ? (
        <div className="mt-6 flex flex-wrap items-center gap-4 rounded-3xl bg-mint p-6">
          <CheckCircle2 className="size-6 text-emerald" />
          <p className="flex-1">This report was published as an announcement.</p>
          <Link href={`/admin/announcements/${r.announcement_id}`} className="btn-primary py-2.5">Manage announcement</Link>
          <Link href={`/announcements/${r.announcement_id}`} target="_blank" className="btn-ghost py-2.5">
            <ExternalLink className="size-4" /> View page
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-10 mb-6">
            <h2 className="text-2xl font-medium">Check the details, then publish</h2>
            <p className="mt-1 max-w-2xl text-sm text-muted">
              Their details are filled in below. If you aren’t sure the news is right, call them or the family first. You can
              change anything, and choose whether to text subscribers.
            </p>
          </div>
          <AnnouncementForm
            mode="create"
            action={approve}
            counts={{ janazah: stats.janazah, sick: stats.sick }}
            initial={{
              type: r.type,
              person_name: r.person_name,
              subtitle: r.subtitle ?? "",
              event_at: r.event_at ?? "",
              event_note: r.event_note ?? "",
              location: r.location ?? "",
              location_detail: r.location_detail ?? "",
              secondary_location: r.secondary_location ?? "",
              details: r.details ?? "",
              contact: r.contact ?? "",
            }}
          />
        </>
      )}
    </div>
  );
}
