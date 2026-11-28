# Halifax Muslim — One Community

A website where community members subscribe with their phone number to receive a **text message when someone is sick or a janazah is announced**, plus a **PayPal donation page** and a page explaining the virtues and etiquette of visiting the sick and attending the janazah.

## Features

**Public site**
- **Home** — illustrated Halifax harbour hero, live announcements, the virtues of visiting the sick and janazah (with authentic hadith), how-it-works, donate call-to-action.
- **Text alerts** (`/subscribe`) — phone number + one-time SMS code verification, choose janazah alerts, sick-visit alerts, or both. Consent checkbox (CASL-friendly). `/unsubscribe` works the same way, and replying **STOP** to any text also works.
- **Announcements** (`/announcements`, `/announcements/[id]`) — every text links to a page with the time, masjid/hospital, burial place, “Get directions”, “Add to calendar” (.ics), share button and the relevant du‘as.
- **Why it matters** (`/guidance`) — hadith on visiting the sick and janazah, visiting etiquette, du‘as with Arabic/transliteration/meaning, step-by-step guide to praying janazah.
- **Donate** (`/donate`) — choose a cause and amount, then check out securely on PayPal (PayPal account or debit/credit card).

**Admin** (`/admin`, password-protected)
- One click “Announce a janazah” / “Someone is sick”.
- Form adapts to the type; **live SMS preview** with character/segment count; message text auto-generated and editable.
- Publish to the website and text all matching subscribers in one step (with confirmation), resend, archive, delete.
- Subscriber list with search, removal and CSV export.

## Running locally

```bash
npm install
cp .env.example .env.local   # then edit values
npm run dev
```

Open http://localhost:3000. Admin is at http://localhost:3000/admin (in development the password defaults to `admin` if `ADMIN_PASSWORD` is not set).

Without Twilio credentials the site runs in **SMS dev mode**: texts are printed to the terminal and the verification code is shown on screen, so you can test everything without sending real messages.

## Configuration (`.env.local` / hosting environment variables)

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_NAME` | Name shown on the site and in texts (default “Halifax Muslim”). |
| `NEXT_PUBLIC_SITE_URL` | Public URL, used for links inside text messages. |
| `ADMIN_PASSWORD` | Password for `/admin`. **Required in production.** |
| `SESSION_SECRET` | Long random string for signing admin sessions (`openssl rand -hex 32`). **Required in production.** |
| `DATABASE_URL` | `file:./data/community.db` (SQLite file) or a Turso `libsql://…` URL. |
| `DATABASE_AUTH_TOKEN` | Only for Turso. |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` | Twilio credentials for sending SMS. |
| `TWILIO_MESSAGING_SERVICE_SID` *or* `TWILIO_FROM_NUMBER` | Sender. A Messaging Service is recommended for sending to many people. |
| `NEXT_PUBLIC_PAYPAL_HOSTED_BUTTON_ID` | Option A: a PayPal Donate button ID. |
| `NEXT_PUBLIC_PAYPAL_BUSINESS` | Option B: PayPal business email / merchant ID (donors pick the amount on the site). |
| `NEXT_PUBLIC_PAYPAL_CURRENCY` | Default `CAD`. |

### Setting up SMS (Twilio)
1. Create a Twilio account and buy a Canadian phone number (or create a Messaging Service with one).
2. Put the SID, auth token and number / messaging service SID in your environment variables.
3. In the phone number’s settings, set **“A message comes in”** webhook to `https://YOUR-SITE/api/sms/inbound` (HTTP POST). This keeps the subscriber list in sync when people reply STOP / START. Twilio itself blocks texts to anyone who replied STOP.

### Setting up PayPal donations
- **Option B (simplest, lets donors pick an amount and cause on the site):** set `NEXT_PUBLIC_PAYPAL_BUSINESS` to the masjid’s PayPal business account email. The donor is sent to PayPal with the amount and cause pre-filled.
- **Option A:** create a Donate button at paypal.com (Pay & Get Paid → Donate button) and set `NEXT_PUBLIC_PAYPAL_HOSTED_BUTTON_ID`. Amount is then chosen on PayPal.
- Set the PayPal “return URL” to `https://YOUR-SITE/donate/thank-you` for the thank-you page.

## Deploying

- **A small VPS / Render / Railway with a persistent disk:** `npm run build && npm start`, keep `DATABASE_URL=file:./data/community.db` on the persistent disk.
- **Vercel (serverless):** create a free [Turso](https://turso.tech) database and set `DATABASE_URL=libsql://…` and `DATABASE_AUTH_TOKEN`. (A local SQLite file does not persist on serverless hosting.)

Database tables are created automatically on first run.

## Tech

Next.js (App Router, server actions), React, Tailwind CSS, libSQL/SQLite, Twilio REST API, PayPal Donate. All illustrations are hand-built SVG in `src/components/art.tsx`, so they’re crisp on every screen and need no image files.

## Content

Hadith and du‘as live in `src/lib/content.ts` with their sources. Please have a local imam review the wording before launch, and keep the sources accurate if you edit them.
