import { notFound } from "next/navigation";
import { ReportReview } from "@/components/report-review";
import { getReport, subscriberStats } from "@/lib/data";

export default async function ReviewReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [r, stats] = await Promise.all([getReport(id), subscriberStats()]);
  if (!r) notFound();
  return <ReportReview r={r} stats={stats} />;
}
