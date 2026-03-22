import { initializeApp, getApps, type FirebaseApp } from "firebase/app"
import { getFirestore } from "firebase/firestore"
import { getAnalytics } from "firebase/analytics"

/* ----------  Singleton Firebase App ---------- */
function initFirebaseApp(): FirebaseApp {
  // Re-use the app on hot-reloads / in API routes
  if (getApps().length) return getApps()[0]

  return initializeApp({
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
  })
}

const app = initFirebaseApp()

/* ----------  FULL Firestore SDK everywhere ---------- */
export const db = getFirestore(app)

/* ----------  Analytics (browser only) ---------- */
export const analytics = typeof window !== "undefined" ? getAnalytics(app) : null

export default app
