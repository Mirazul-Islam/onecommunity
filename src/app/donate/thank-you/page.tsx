import type { Metadata } from "next";
import Link from "next/link";
import { Bell } from "lucide-react";
import { SeedArt } from "@/components/art";

export const metadata: Metadata = { title: "Thank you", robots: { index: false } };

export default function ThankYouPage() {
  return (
    <div className="container-x max-w-2xl py-16 text-center sm:py-24">
      <SeedArt id="thanks-seed" className="mx-auto w-48 drop-shadow-xl" />
      <p lang="ar" className="arabic mt-8 text-4xl text-gold">جَزَاكُمُ اللَّهُ خَيْرًا</p>
      <h1 className="mt-4 text-4xl font-medium sm:text-5xl">JazakAllahu khayran</h1>
      <p className="mx-auto mt-4 max-w-lg text-lg leading-relaxed text-muted">
        May Allah accept your sadaqah, multiply it many times over, and make it a light for you on the Day of
        Judgement. PayPal will email you a receipt.
      </p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-ghost">Back home</Link>
        <Link href="/subscribe" className="btn-primary">
          <Bell className="size-4" /> Get community alerts
        </Link>
      </div>
    </div>
  );
}
