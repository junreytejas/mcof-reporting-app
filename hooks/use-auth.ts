"use client"

import { useState, useEffect, useContext, createContext, type ReactNode } from "react"
import { authService, type AuthUser } from "@/lib/firebase-auth"

interface AuthContextType {
  user: AuthUser | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string, userData: any) => Promise<void>
  signOut: () => Promise<void>
  resetPassword: (email: string) => Promise<void>
  error: string | null
  clearError: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const unsubscribe = authService.onAuthStateChanged((user) => {
      setUser(user)
      setLoading(false)
    })

    return unsubscribe
  }, [])

  const signIn = async (email: string, password: string) => {
    try {
      setError(null)
      setLoading(true)
      const user = await authService.signIn(email, password)
      setUser(user)
    } catch (error) {
      setError((error as Error).message)
      throw error
    } finally {
      setLoading(false)
    }
  }

  const signUp = async (email: string, password: string, userData: any) => {
    try {
      setError(null)
      setLoading(true)
      const user = await authService.signUp(email, password, userData)
      setUser(user)
    } catch (error) {
      setError((error as Error).message)
      throw error
    } finally {
      setLoading(false)
    }
  }

  const signOut = async () => {
    try {
      setError(null)
      await authService.signOut()
      setUser(null)
    } catch (error) {
      setError((error as Error).message)
      throw error
    }
  }

  const resetPassword = async (email: string) => {
    try {
      setError(null)
      await authService.resetPassword(email)
    } catch (error) {
      setError((error as Error).message)
      throw error
    }
  }

  const clearError = () => setError(null)

  const value = {
    user,
    loading,
    signIn,
    signUp,
    signOut,
    resetPassword,
    error,
    clearError,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
