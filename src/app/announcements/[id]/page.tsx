import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAnnouncement } from "@/lib/data";
import { AnnouncementView } from "@/components/announcement-view";
import { getI18n } from "@/lib/i18n-server";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

async function load(raw: string) {
  const id = Number(raw);
  if (!Number.isInteger(id) || id < 1) return null;
  return getAnnouncement(id).catch(() => null);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [{ t }, a] = await Promise.all([getI18n(), load((await params).id)]);
  if (!a) return { title: t.announcements.metaTitle };
  const title = a.type === "janazah" ? t.detail.metaJanazah(a.person_name) : t.detail.metaSick(a.person_name);
  return { title, description: t.types[a.type].blurb };
}

export default async function AnnouncementPage({ params }: Props) {
  const { id: raw } = await params;
  const id = Number(raw);
  if (!Number.isInteger(id) || id < 1) notFound();
  const [{ lang }, a] = await Promise.all([getI18n(), getAnnouncement(id)]);
  if (!a) notFound();
  return <AnnouncementView a={a} lang={lang} />;
}
