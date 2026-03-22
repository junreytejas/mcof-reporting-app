import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged,
  type User as FirebaseUser,
  type AuthError,
} from "firebase/auth"
import { doc, getDoc, setDoc } from "firebase/firestore"
import { auth, db } from "./firebase-client"
import { adminAuth } from "./firebase-admin"
import type { User } from "../app/page"

// Custom claims interface
interface CustomClaims {
  role?: "pastor" | "leader"
  churchId?: string
}

// Enhanced user interface with Firebase user
export interface AuthUser extends User {
  firebaseUser: FirebaseUser
  customClaims?: CustomClaims
}

// Authentication service
export const authService = {
  // Sign up new user
  async signUp(email: string, password: string, userData: Omit<User, "id">): Promise<AuthUser> {
    if (!auth || !db) {
      throw new Error("Firebase not initialized on client")
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password)
      const firebaseUser = userCredential.user

      // Update Firebase Auth profile
      await updateProfile(firebaseUser, {
        displayName: userData.name,
      })

      // Set custom claims for role-based access (server-side)
      try {
        await adminAuth.setCustomUserClaims(firebaseUser.uid, { role: userData.role })
      } catch (error) {
        console.warn("Could not set custom claims:", error)
      }

      // Create user document in Firestore
      const userDoc: User = {
        id: firebaseUser.uid,
        name: userData.name,
        email: userData.email,
        role: userData.role,
        createdBy: userData.createdBy,
        createdAt: new Date().toISOString(),
      }

      await setDoc(doc(db, "users", firebaseUser.uid), userDoc)

      return {
        ...userDoc,
        firebaseUser,
      }
    } catch (error) {
      throw this.handleAuthError(error as AuthError)
    }
  },

  // Sign in existing user
  async signIn(email: string, password: string): Promise<AuthUser> {
    if (!auth || !db) {
      throw new Error("Firebase not initialized on client")
    }

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password)
      const firebaseUser = userCredential.user

      // Get user data from Firestore
      const userDoc = await getDoc(doc(db, "users", firebaseUser.uid))
      if (!userDoc.exists()) {
        throw new Error("User profile not found")
      }

      const userData = userDoc.data() as User

      // Get custom claims
      const idTokenResult = await firebaseUser.getIdTokenResult()
      const customClaims = idTokenResult.claims as CustomClaims

      return {
        ...userData,
        firebaseUser,
        customClaims,
      }
    } catch (error) {
      throw this.handleAuthError(error as AuthError)
    }
  },

  // Sign out user
  async signOut(): Promise<void> {
    if (!auth) {
      throw new Error("Firebase not initialized on client")
    }

    try {
      await signOut(auth)
    } catch (error) {
      throw this.handleAuthError(error as AuthError)
    }
  },

  // Send password reset email
  async resetPassword(email: string): Promise<void> {
    if (!auth) {
      throw new Error("Firebase not initialized on client")
    }

    try {
      await sendPasswordResetEmail(auth, email)
    } catch (error) {
      throw this.handleAuthError(error as AuthError)
    }
  },

  // Get current user
  async getCurrentUser(): Promise<AuthUser | null> {
    if (!auth || !db) return null

    const firebaseUser = auth.currentUser
    if (!firebaseUser) return null

    try {
      const userDoc = await getDoc(doc(db, "users", firebaseUser.uid))
      if (!userDoc.exists()) return null

      const userData = userDoc.data() as User
      const idTokenResult = await firebaseUser.getIdTokenResult()
      const customClaims = idTokenResult.claims as CustomClaims

      return {
        ...userData,
        firebaseUser,
        customClaims,
      }
    } catch (error) {
      console.error("Error getting current user:", error)
      return null
    }
  },

  // Listen to auth state changes
  onAuthStateChanged(callback: (user: AuthUser | null) => void): () => void {
    if (!auth || !db) {
      callback(null)
      return () => {}
    }

    return onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const userDoc = await getDoc(doc(db, "users", firebaseUser.uid))
          if (userDoc.exists()) {
            const userData = userDoc.data() as User
            const idTokenResult = await firebaseUser.getIdTokenResult()
            const customClaims = idTokenResult.claims as CustomClaims

            callback({
              ...userData,
              firebaseUser,
              customClaims,
            })
          } else {
            callback(null)
          }
        } catch (error) {
          console.error("Error in auth state change:", error)
          callback(null)
        }
      } else {
        callback(null)
      }
    })
  },

  // Get ID token for API calls
  async getIdToken(): Promise<string | null> {
    if (!auth) return null

    const user = auth.currentUser
    if (!user) return null

    try {
      return await user.getIdToken()
    } catch (error) {
      console.error("Error getting ID token:", error)
      return null
    }
  },

  // Handle authentication errors
  handleAuthError(error: AuthError): Error {
    let message = "An authentication error occurred"

    switch (error.code) {
      case "auth/user-not-found":
        message = "No account found with this email address"
        break
      case "auth/wrong-password":
        message = "Incorrect password"
        break
      case "auth/email-already-in-use":
        message = "An account with this email already exists"
        break
      case "auth/weak-password":
        message = "Password should be at least 6 characters"
        break
      case "auth/invalid-email":
        message = "Invalid email address"
        break
      case "auth/user-disabled":
        message = "This account has been disabled"
        break
      case "auth/too-many-requests":
        message = "Too many failed attempts. Please try again later"
        break
      case "auth/network-request-failed":
        message = "Network error. Please check your connection"
        break
      case "auth/operation-not-allowed":
        message = "Email/password authentication is not enabled"
        break
      default:
        message = error.message
    }

    return new Error(message)
  },
}
