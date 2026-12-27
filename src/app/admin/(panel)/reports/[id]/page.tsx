import { notFound } from "next/navigation";
import { ReportReview } from "@/components/report-review";
import { getReport, recipientCounts } from "@/lib/data";

export default async function ReviewReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [r, counts] = await Promise.all([getReport(id), recipientCounts()]);
  if (!r) notFound();
  return <ReportReview r={r} counts={counts} />;
}
