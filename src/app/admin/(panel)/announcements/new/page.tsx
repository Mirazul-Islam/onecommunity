import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AnnouncementForm } from "@/components/announcement-form";
import { createAnnouncement } from "@/lib/admin-actions";
import { subscriberStats } from "@/lib/data";

export default async function NewAnnouncementPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  const stats = await subscriberStats();
  return (
    <div>
      <Link href="/admin" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> Dashboard
      </Link>
      <h1 className="mt-3 mb-8 text-3xl font-medium sm:text-4xl">New announcement</h1>
      <AnnouncementForm
        mode="create"
        action={createAnnouncement}
        initial={{ type: type === "sick" ? "sick" : "janazah" }}
        counts={{ janazah: stats.janazah, sick: stats.sick }}
      />
    </div>
  );
}
