import { cert, getApps, initializeApp, type App } from "firebase-admin/app"
import { getAuth, type Auth } from "firebase-admin/auth"
import { getFirestore, type Firestore } from "firebase-admin/firestore"

function parseServiceAccount() {
  const raw = process.env.FIREBASE_ADMIN_SERVICE_ACCOUNT
  if (!raw) {
    throw new Error(
      "Missing FIREBASE_ADMIN_SERVICE_ACCOUNT environment variable."
    )
  }

  try {
    return JSON.parse(raw)
  } catch {
    throw new Error("Invalid JSON in FIREBASE_ADMIN_SERVICE_ACCOUNT.")
  }
}

export function getFirebaseAdminApp(): App {
  if (getApps().length > 0) {
    return getApps()[0]!
  }

  const serviceAccount = parseServiceAccount()
  const projectId =
    process.env.FIREBASE_PROJECT_ID || serviceAccount.project_id

  return initializeApp({
    credential: cert(serviceAccount),
    projectId,
  })
}

export function getAdminDb(): Firestore {
  return getFirestore(getFirebaseAdminApp())
}

export function getAdminAuth(): Auth {
  return getAuth(getFirebaseAdminApp())
}
