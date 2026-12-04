import Link from "next/link";
import { ChevronRight, Inbox } from "lucide-react";
import { listReports } from "@/lib/data";
import { timeAgo } from "@/lib/announcements";
import { formatPhone } from "@/lib/phone";
import { TypeBadge } from "@/components/announcement-card";
import { ReportStatusPill } from "@/components/report-status";

export default async function ReportsPage() {
  const reports = await listReports();
  const pending = reports.filter((r) => r.status === "pending");
  const handled = reports.filter((r) => r.status !== "pending");

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-medium sm:text-4xl">Reports from the community</h1>
        <p className="mt-1 max-w-2xl text-muted">
          People can tell you about a janazah or someone who is sick from the public “Let us know” page. Nothing is shown on
          the website or texted until you review and publish it.
        </p>
      </div>

      <section>
        <h2 className="flex items-center gap-2 text-xl font-medium">
          Waiting for review
          <span className="rounded-full bg-gold/15 px-2.5 py-0.5 text-sm font-semibold text-gold-deep">{pending.length}</span>
        </h2>
        {pending.length ? (
          <ReportList reports={pending} />
        ) : (
          <div className="card mt-4 flex flex-col items-center px-6 py-10 text-center">
            <Inbox className="size-8 text-muted" />
            <p className="mt-3 text-muted">Nothing waiting. New reports will appear here.</p>
          </div>
        )}
      </section>

      {handled.length > 0 && (
        <section>
          <h2 className="text-xl font-medium">Handled</h2>
          <ReportList reports={handled} />
        </section>
      )}
    </div>
  );
}

function ReportList({ reports }: { reports: Awaited<ReturnType<typeof listReports>> }) {
  return (
    <div className="card mt-4 overflow-hidden">
      <ul className="divide-y divide-linen">
        {reports.map((r) => (
          <li key={r.id}>
            <Link href={`/admin/reports/${r.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4 transition hover:bg-sand/60">
              <TypeBadge type={r.type} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold" dir="auto">{r.person_name}</span>
                <span className="block truncate text-sm text-muted">
                  From <span dir="auto">{r.submitter_name}</span>
                  {r.submitter_relation ? <> (<span dir="auto">{r.submitter_relation}</span>)</> : null} · {formatPhone(r.submitter_phone)}
                </span>
              </span>
              <span className="flex items-center gap-3 text-xs text-muted">
                <ReportStatusPill status={r.status} />
                <span className="hidden sm:inline">{timeAgo(r.created_at)}</span>
                <ChevronRight className="size-4" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
