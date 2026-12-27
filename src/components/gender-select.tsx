"use client";

import { useState, useTransition } from "react";
import { setSubscriberGender } from "@/lib/admin-actions";
import type { Gender } from "@/lib/announcements";

/** Lets an admin set or correct a subscriber's gender; saves as soon as it changes. */
export function GenderSelect({ phone, gender, label }: { phone: string; gender: Gender | null; label: string }) {
  const [value, setValue] = useState<string>(gender ?? "");
  const [failed, setFailed] = useState(false);
  const [pending, start] = useTransition();

  return (
    <>
      <select
        aria-label={`Gender for ${label}`}
        value={value}
        disabled={pending}
        onChange={(e) => {
          const next = e.target.value;
          const previous = value;
          setValue(next);
          setFailed(false);
          start(async () => {
            try {
              await setSubscriberGender(phone, next);
            } catch {
              setValue(previous);
              setFailed(true);
            }
          });
        }}
        className="rounded-lg border border-linen bg-white px-2 py-1.5 text-sm disabled:opacity-60"
      >
        <option value="">Not set</option>
        <option value="male">Male</option>
        <option value="female">Female</option>
      </select>
      {failed && <span role="alert" className="mt-1 block text-xs text-[#8a3b33]">Couldn’t save. Try again.</span>}
    </>
  );
}
