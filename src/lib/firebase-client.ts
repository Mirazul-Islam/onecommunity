import { getApps, initializeApp } from "firebase/app";

/**
 * Firebase web app config for the browser. These values identify the project; they are not secrets
 * (access to the database is controlled by firestore.rules and the server-side Admin SDK in ./firebase.ts).
 */
export const firebaseConfig = {
  apiKey: "AIzaSyDELOvc7jzPVtLGOjQdQQEkH5pQPPRMm3w",
  authDomain: "onecommunity-eca48.firebaseapp.com",
  projectId: "onecommunity-eca48",
  storageBucket: "onecommunity-eca48.firebasestorage.app",
  messagingSenderId: "1070738242735",
  appId: "1:1070738242735:web:970e313dce52611520285a",
  measurementId: "G-KNSFGXPPRG",
};

/** The browser Firebase app (call only in client code). */
export function firebaseApp() {
  return getApps()[0] ?? initializeApp(firebaseConfig);
}
