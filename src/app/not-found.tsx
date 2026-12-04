import Link from "next/link";
import { Lantern } from "@/components/art";
import { getI18n } from "@/lib/i18n-server";
import { localePath } from "@/lib/i18n";

export default async function NotFound() {
  const { lang, t } = await getI18n();
  return (
    <div className="container-x flex flex-col items-center py-20 text-center">
      <Lantern id="nf-lantern" className="h-48 w-16 animate-float" />
      <h1 className="mt-6 text-4xl font-medium">{t.notFound.title}</h1>
      <p className="mt-2 text-muted">{t.notFound.body}</p>
      <Link href={localePath(lang, "/")} className="btn-primary mt-8">{t.common.backHome}</Link>
    </div>
  );
}
