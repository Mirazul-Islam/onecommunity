"use client";

import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { Lantern } from "@/components/art";
import { useI18n } from "@/components/lang-provider";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { t, l } = useI18n();
  return (
    <div className="container-x flex flex-col items-center py-20 text-center">
      <Lantern id="err-lantern" className="h-48 w-16 animate-float" />
      <h1 className="mt-6 text-4xl font-medium">{t.error.title}</h1>
      <p className="mt-2 max-w-md text-muted">{t.error.body}</p>
      <div className="mt-8 flex gap-3">
        <button onClick={reset} className="btn-primary">
          <RotateCcw className="size-4" /> {t.error.retry}
        </button>
        <Link href={l("/")} className="btn-ghost">{t.common.backHome}</Link>
      </div>
    </div>
  );
}
