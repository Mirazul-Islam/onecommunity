import type { Metadata } from "next";
import Link from "next/link";
import { Inbox, LayoutDashboard, LogOut, Plus, Users } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { logout } from "@/lib/admin-actions";
import { countPendingReports, orFallback } from "@/lib/data";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const pending = await orFallback(countPendingReports(), 0);
  return (
    <div className="min-h-[70vh] bg-parchment/40">
      <div className="border-b border-linen bg-white/70">
        <div className="container-x flex flex-wrap items-center justify-between gap-3 py-3">
          <nav className="flex gap-1 overflow-x-auto text-sm font-medium" aria-label="Admin">
            <Link href="/admin" className="inline-flex items-center gap-2 rounded-full px-4 py-2 hover:bg-sand">
              <LayoutDashboard className="size-4" /> Dashboard
            </Link>
            <Link href="/admin/reports" className="inline-flex items-center gap-2 rounded-full px-4 py-2 hover:bg-sand">
              <Inbox className="size-4" /> Reports
              {pending > 0 && (
                <span className="grid min-w-5 place-items-center rounded-full bg-gold px-1.5 text-xs font-bold text-ink">{pending}</span>
              )}
            </Link>
            <Link href="/admin/subscribers" className="inline-flex items-center gap-2 rounded-full px-4 py-2 hover:bg-sand">
              <Users className="size-4" /> Subscribers
            </Link>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/admin/announcements/new" className="btn-primary py-2">
              <Plus className="size-4" /> New announcement
            </Link>
            <form action={logout}>
              <button className="btn-ghost py-2" title="Sign out">
                <LogOut className="size-4" /> <span className="max-sm:sr-only">Sign out</span>
              </button>
            </form>
          </div>
        </div>
      </div>
      <div className="container-x py-10">{children}</div>
    </div>
  );
}
