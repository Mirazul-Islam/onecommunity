import "server-only";
import { cert, getApps, initializeApp, type AppOptions } from "firebase-admin/app";
import { getFirestore, type Firestore } from "firebase-admin/firestore";

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super(
      "Firebase is not configured. Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY " +
        "(from a Firebase service account key) in your environment variables. See README.md → Firebase.",
    );
    this.name = "DatabaseNotConfiguredError";
  }
}

function privateKey() {
  let key = process.env.FIREBASE_PRIVATE_KEY || "";
  if ((key.startsWith('"') && key.endsWith('"')) || (key.startsWith("'") && key.endsWith("'"))) key = key.slice(1, -1);
  return key.replace(/\\n/g, "\n");
}

function appOptions(): AppOptions {
  // The Firebase project ID is public (it is in the web app config), so default to this site's project.
  const projectId = process.env.FIREBASE_PROJECT_ID || "onecommunity-eca48";
  // Local Firestore emulator: no credentials needed.
  if (process.env.FIRESTORE_EMULATOR_HOST) return { projectId: projectId || "demo-onecommunity" };
  if (projectId && process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY) {
    return {
      projectId,
      credential: cert({ projectId, clientEmail: process.env.FIREBASE_CLIENT_EMAIL, privateKey: privateKey() }),
    };
  }
  throw new DatabaseNotConfiguredError();
}

const globalForFirebase = globalThis as unknown as { __firestore?: Firestore };

/** The shared Firestore instance (server only — uses the Admin SDK, which bypasses security rules). */
export function firestore(): Firestore {
  if (!globalForFirebase.__firestore) {
    const app = getApps()[0] ?? initializeApp(appOptions());
    const db = getFirestore(app);
    // REST avoids slow gRPC cold starts on serverless hosts like Netlify.
    db.settings({ preferRest: true, ignoreUndefinedProperties: true });
    globalForFirebase.__firestore = db;
  }
  return globalForFirebase.__firestore;
}
