import { initializeApp, getApps, cert, type App } from "firebase-admin/app"
import { getAuth } from "firebase-admin/auth"
import { getFirestore } from "firebase-admin/firestore"

let adminApp: App

function getAdminApp() {
  if (adminApp) return adminApp

  // Check if we're in a server environment
  if (typeof window !== "undefined") {
    throw new Error("Firebase Admin SDK should only be used on the server side")
  }

  if (getApps().length === 0) {
    adminApp = initializeApp({
      credential: cert({
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
      }),
    })
  } else {
    adminApp = getApps()[0]
  }

  return adminApp
}

// Export admin services (server-side only)
export const adminAuth = getAuth(getAdminApp())
export const adminDb = getFirestore(getAdminApp())

export { getAdminApp }
