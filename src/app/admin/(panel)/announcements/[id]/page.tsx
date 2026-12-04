import Link from "next/link";
import { notFound } from "next/navigation";
import { Archive, ArchiveRestore, ArrowLeft, CheckCircle2, ExternalLink, Trash2, XCircle } from "lucide-react";
import { AnnouncementForm } from "@/components/announcement-form";
import { deleteAnnouncement, setAnnouncementStatus, updateAnnouncement } from "@/lib/admin-actions";
import { getAnnouncement, subscriberStats } from "@/lib/data";
import { timeAgo } from "@/lib/announcements";
import { ConfirmButton } from "@/components/confirm-button";

export default async function EditAnnouncementPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ sent?: string; failed?: string; created?: string; saved?: string; from?: string }>;
}) {
  const id = Number((await params).id);
  const sp = await searchParams;
  const [a, stats] = await Promise.all([getAnnouncement(id), subscriberStats()]);
  if (!a) notFound();

  const update = updateAnnouncement.bind(null, id);
  const archive = setAnnouncementStatus.bind(null, id, a.status === "active" ? "archived" : "active");
  const remove = deleteAnnouncement.bind(null, id);

  return (
    <div>
      <Link href="/admin" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> Dashboard
      </Link>

      {sp.sent !== undefined && (
        <div className={`mt-4 flex items-center gap-3 rounded-2xl p-4 ${Number(sp.failed) ? "bg-gold/15" : "bg-mint"}`}>
          <CheckCircle2 className="size-5 text-emerald" />
          <p className="text-sm">
            <strong>{sp.from === "report" ? "Report approved and published." : "Published."}</strong> Texted {sp.sent} subscriber{sp.sent === "1" ? "" : "s"}
            {Number(sp.failed) ? `, ${sp.failed} failed (invalid or opted-out numbers).` : "."}
          </p>
        </div>
      )}
      {(sp.created || sp.saved) && (
        <div className="mt-4 flex items-center gap-3 rounded-2xl bg-mint p-4 text-sm">
          <CheckCircle2 className="size-5 text-emerald" /> {sp.created ? `${sp.from === "report" ? "Report approved. " : ""}Published to the website (no texts sent).` : "Changes saved."}
        </div>
      )}

      <div className="mt-4 mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-medium sm:text-4xl">{a.person_name}</h1>
          <p className="mt-1 text-sm text-muted">
            Posted {timeAgo(a.created_at)} ·{" "}
            {a.notified_at ? `${a.sent_count} texts sent${a.failed_count ? `, ${a.failed_count} failed` : ""}` : "not texted yet"} ·{" "}
            {a.status === "active" ? "Live" : "Archived"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`/announcements/${a.id}`} target="_blank" className="btn-ghost py-2">
            <ExternalLink className="size-4" /> View page
          </Link>
          <form action={archive}>
            <button className="btn-ghost py-2">
              {a.status === "active" ? <Archive className="size-4" /> : <ArchiveRestore className="size-4" />}
              {a.status === "active" ? "Archive" : "Restore"}
            </button>
          </form>
          <form action={remove}>
            <ConfirmButton message="Delete this announcement permanently?" className="btn-ghost py-2 text-[#8a3b33]">
              <Trash2 className="size-4" /> Delete
            </ConfirmButton>
          </form>
        </div>
      </div>

      {a.status === "archived" && (
        <p className="mb-6 flex items-center gap-2 rounded-2xl bg-linen/60 p-4 text-sm">
          <XCircle className="size-4" /> Archived announcements appear under “Recently” on the public site.
        </p>
      )}

      <AnnouncementForm
        mode="edit"
        action={update}
        alreadyNotified={Boolean(a.notified_at)}
        counts={{ janazah: stats.janazah, sick: stats.sick }}
        initial={{
          type: a.type,
          person_name: a.person_name,
          subtitle: a.subtitle ?? "",
          event_at: a.event_at ?? "",
          event_note: a.event_note ?? "",
          location: a.location ?? "",
          location_detail: a.location_detail ?? "",
          secondary_location: a.secondary_location ?? "",
          details: a.details ?? "",
          contact: a.contact ?? "",
          sms_body: a.sms_body ?? "",
        }}
      />
    </div>
  );
}
