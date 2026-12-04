"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";
import { useI18n } from "./lang-provider";

export function ShareButton({ title, text, url, className = "btn-ghost" }: { title: string; text: string; url: string; className?: string }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  async function share() {
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch {
        /* cancelled */
      }
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }
  return (
    <button type="button" onClick={share} className={className}>
      {copied ? <Check className="size-4" /> : <Share2 className="size-4" />}
      {copied ? t.detail.copied : t.detail.share}
    </button>
  );
}
