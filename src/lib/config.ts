export const site = {
  name: process.env.NEXT_PUBLIC_SITE_NAME || "Halifax Muslim",
  tagline: "One community — present in hardship, together in prayer.",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  timeZone: "America/Halifax",
  city: "Halifax, Nova Scotia",
};

export const paypal = {
  hostedButtonId: process.env.NEXT_PUBLIC_PAYPAL_HOSTED_BUTTON_ID || "",
  business: process.env.NEXT_PUBLIC_PAYPAL_BUSINESS || "",
  currency: process.env.NEXT_PUBLIC_PAYPAL_CURRENCY || "CAD",
};

export const isProd = process.env.NODE_ENV === "production";
