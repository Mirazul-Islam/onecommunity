# Halifax Muslim — One Community

A website where community members subscribe with their phone number to receive a **text message when someone is sick or a janazah is announced**, plus a **PayPal donation page** and a page explaining the virtues and etiquette of visiting the sick and attending the janazah.

## Features

**Public site**
- **Home** — illustrated Halifax harbour hero, live announcements, the virtues of visiting the sick and janazah (with authentic hadith), how-it-works, donate call-to-action.
- **Text alerts** (`/subscribe`) — phone number + one-time SMS code verification, choose janazah alerts, sick-visit alerts, or both. Consent checkbox (CASL-friendly). `/unsubscribe` works the same way, and replying **STOP** to any text also works.
- **Announcements** (`/announcements`, `/announcements/[id]`) — every text links to a page with the time, masjid/hospital, burial place, “Get directions”, “Add to calendar” (.ics), share button and the relevant du‘as.
- **Let us know** (`/report`) — anyone can tell the admins about a janazah or someone who is sick: the details they know, plus their own name and phone (seen only by admins) and a confirmation that the family is okay with it being shared. Nothing is published until an admin approves it.
- **Why it matters** (`/guidance`) — hadith on visiting the sick and janazah, visiting etiquette, du‘as with Arabic/transliteration/meaning, step-by-step guide to praying janazah.
- **Donate** (`/donate`) — choose a cause and amount, then check out securely on PayPal (PayPal account or debit/credit card).

**Admin** (`/admin`, password-protected)
- One click “Announce a janazah” / “Someone is sick”.
- Form adapts to the type; **live SMS preview** with character/segment count; message text auto-generated and editable.
- Publish to the website and text all matching subscribers in one step (with confirmation), resend, archive, delete.
- **Reports** (`/admin/reports`) — news sent in from “Let us know”. Open one to see who sent it (with Call / Text buttons), then check the pre-filled announcement form and publish (optionally texting subscribers), or dismiss it. A badge in the admin menu shows how many are waiting, and `ADMIN_ALERT_PHONES` can text you when a new one arrives.
- Subscriber list with search, removal and CSV export.

## Running locally

```bash
npm install
cp .env.example .env.local   # then edit values
npm run dev
```

Open http://localhost:3000. Admin is at http://localhost:3000/admin (in development the password defaults to `admin` if `ADMIN_PASSWORD` is not set).

You'll need Firebase settings (see **Firebase** below) or the Firestore emulator. Without Twilio credentials the site runs in **SMS dev mode**: texts are printed to the terminal and the verification code is shown on screen, so you can test everything without sending real messages.

## Configuration (`.env.local` / hosting environment variables)

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_NAME` | Name shown on the site and in texts (default “Halifax Muslim”). |
| `NEXT_PUBLIC_SITE_NAME_AR` | Name on the Arabic site (default “مسلمو هاليفاكس”). |
| `NEXT_PUBLIC_SITE_URL` | Public URL, used for links inside text messages. |
| `ADMIN_PASSWORD` | Password for `/admin`. **Required in production.** |
| `SESSION_SECRET` | Long random string for signing admin sessions (`openssl rand -hex 32`). **Required in production.** |
| `ADMIN_ALERT_PHONES` | Optional. Comma-separated phone numbers that get a text when a new report arrives from “Let us know”. |
| `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` | Firestore database access (from a Firebase service account key). |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` | Twilio credentials for sending SMS. |
| `TWILIO_MESSAGING_SERVICE_SID` *or* `TWILIO_FROM_NUMBER` | Sender. A Messaging Service is recommended for sending to many people. |
| `NEXT_PUBLIC_PAYPAL_HOSTED_BUTTON_ID` | Option A: a PayPal Donate button ID. |
| `NEXT_PUBLIC_PAYPAL_BUSINESS` | Option B: PayPal business email / merchant ID (donors pick the amount on the site). |
| `NEXT_PUBLIC_PAYPAL_CURRENCY` | Default `CAD`. |

### Firebase (database)
All data — subscribers, announcements, verification codes and the text-message log — is stored in **Cloud Firestore**. Only the website's server talks to Firestore (via the Admin SDK); browsers never do.

1. In the [Firebase console](https://console.firebase.google.com), open the project (`onecommunity-eca48`) → **Build → Firestore Database → Create database** (production mode, region `northamerica-northeast1` (Montréal) to keep data in Canada).
2. **Project settings → Service accounts → Generate new private key.** A JSON file downloads — keep it private.
3. Copy `project_id`, `client_email` and `private_key` from that file into `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL` and `FIREBASE_PRIVATE_KEY` (in Netlify paste the private key exactly as it appears in the JSON, including the `\n`s).
4. Lock down direct access by publishing the included rules: paste `firestore.rules` into **Firestore → Rules**, or run `npx firebase-tools deploy --only firestore:rules` (`.firebaserc` already points at `onecommunity-eca48`).
5. Optional: add TTL policies on the `expire_at` field for the `verifications` and `rate_limits` collections so old codes clean themselves up.

No indexes need to be created. Collections: `announcements`, `subscribers` (document id = phone number), `messages`, `verifications`, `rate_limits`, `meta`.

**Analytics:** the site also loads the Firebase web SDK in the browser for Google Analytics only (`src/lib/firebase-client.ts`, started by `src/components/firebase-analytics.tsx`, production builds only). Visit numbers appear in the Firebase console → **Analytics**. Browsers still never read or write Firestore.

For local development without touching real data, run the Firestore emulator (`npx firebase-tools emulators:start --only firestore`) and set `FIRESTORE_EMULATOR_HOST=127.0.0.1:8080`.

### Setting up SMS (Twilio)
1. Create a Twilio account and buy a Canadian phone number (or create a Messaging Service with one).
2. Put the SID, auth token and number / messaging service SID in your environment variables.
3. In the phone number’s settings, set **“A message comes in”** webhook to `https://YOUR-SITE/api/sms/inbound` (HTTP POST). This keeps the subscriber list in sync when people reply STOP / START. Twilio itself blocks texts to anyone who replied STOP.

### Setting up PayPal donations
- **Option B (simplest, lets donors pick an amount and cause on the site):** set `NEXT_PUBLIC_PAYPAL_BUSINESS` to the masjid’s PayPal business account email. The donor is sent to PayPal with the amount and cause pre-filled.
- **Option A:** create a Donate button at paypal.com (Pay & Get Paid → Donate button) and set `NEXT_PUBLIC_PAYPAL_HOSTED_BUTTON_ID`. Amount is then chosen on PayPal.
- Set the PayPal “return URL” to `https://YOUR-SITE/donate/thank-you` for the thank-you page.

## Deploying

### Netlify
1. **Site configuration → Environment variables**, add:
   - `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`
   - `ADMIN_PASSWORD`, `SESSION_SECRET`
   - `NEXT_PUBLIC_SITE_URL` = `https://your-site.netlify.app` (or your own domain)
   - Twilio and PayPal variables when you have them
2. **Deploys → Trigger deploy → Clear cache and deploy site.** (`NEXT_PUBLIC_*` values are baked in at build time, so redeploy after changing them.)

If Firebase isn't configured, public pages still load (with no announcements), the subscribe form says alerts are temporarily unavailable, and the function logs explain what to set.

## Tech

Next.js (App Router, server actions), React, Tailwind CSS, Firebase Cloud Firestore (Admin SDK), Firebase Analytics, Twilio REST API, PayPal Donate. All illustrations are hand-built SVG in `src/components/art.tsx`, so they’re crisp on every screen and need no image files.

## Arabic version

Every public page is also available in Arabic, right-to-left, under `/ar` (`/ar`, `/ar/donate`, `/ar/guidance`, …).
`src/proxy.ts` rewrites `/ar/*` to the same pages and sets the language, so English URLs (including the links in SMS
alerts) are unchanged. All interface text lives in `src/lib/dictionaries.ts`; the Arabic dictionary is typed against the
English one, so a missing translation fails the build. Subscribers who sign up on the Arabic site get their verification
and welcome texts in Arabic. The admin panel, and the alert texts admins write, stay in English.

## Content

Hadith and du‘as live in `src/lib/content.ts` with their sources. Please have a local imam review the wording before launch, and keep the sources accurate if you edit them.
