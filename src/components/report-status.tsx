import type { ReportStatus } from "@/lib/data";

const STYLES: Record<ReportStatus, { label: string; cls: string }> = {
  pending: { label: "Waiting for review", cls: "bg-gold/15 text-gold-deep ring-gold/40" },
  approved: { label: "Published", cls: "bg-mint text-emerald ring-emerald/25" },
  dismissed: { label: "Dismissed", cls: "bg-linen/70 text-muted ring-linen" },
};

export function ReportStatusPill({ status }: { status: ReportStatus }) {
  const s = STYLES[status];
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${s.cls}`}>
      {status === "pending" && <span className="size-1.5 animate-pulse rounded-full bg-gold" />}
      {s.label}
    </span>
  );
}
