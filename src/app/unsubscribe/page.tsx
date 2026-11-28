import type { Metadata } from "next";
import { PhoneFlow } from "@/components/phone-flow";

export const metadata: Metadata = { title: "Unsubscribe", robots: { index: false } };

export default function UnsubscribePage() {
  return (
    <div className="container-x max-w-xl py-14 sm:py-20">
      <div className="mb-8 text-center">
        <span className="eyebrow">Text alerts</span>
        <h1 className="mt-3 text-4xl font-medium">Unsubscribe</h1>
        <p className="mt-3 text-muted">
          We’re sorry to see you go. Confirm your number and we’ll stop sending you alerts. You can also reply STOP to
          any message.
        </p>
      </div>
      <PhoneFlow mode="unsubscribe" />
    </div>
  );
}
