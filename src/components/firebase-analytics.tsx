"use client";

import { useEffect } from "react";
import { firebaseApp } from "@/lib/firebase-client";

/** Starts Google Analytics (via Firebase) in the browser. Production only, so local testing doesn't add visits. */
export function FirebaseAnalytics() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    // Loaded on demand so the Analytics code isn't in the main bundle.
    import("firebase/analytics")
      .then(async ({ getAnalytics, isSupported }) => {
        if (await isSupported()) getAnalytics(firebaseApp());
      })
      .catch(() => {});
  }, []);
  return null;
}
