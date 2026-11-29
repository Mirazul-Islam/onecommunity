"use client";

import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { Lantern } from "@/components/art";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="container-x flex flex-col items-center py-20 text-center">
      <Lantern id="err-lantern" className="h-48 w-16 animate-float" />
      <h1 className="mt-6 text-4xl font-medium">Something went wrong</h1>
      <p className="mt-2 max-w-md text-muted">
        We couldn’t load this page just now. Please try again in a moment, in sha Allah.
      </p>
      <div className="mt-8 flex gap-3">
        <button onClick={reset} className="btn-primary">
          <RotateCcw className="size-4" /> Try again
        </button>
        <Link href="/" className="btn-ghost">Back home</Link>
      </div>
    </div>
  );
}
