import type { NextRequest } from "next/server"
import { adminAuth } from "./firebase-admin"
import type { User } from "../app/page"

export interface AuthenticatedRequest extends NextRequest {
  user: User & {
    uid: string
    role: "pastor" | "leader"
  }
}

// Verify Firebase ID token and extract user info
export async function verifyAuth(request: NextRequest): Promise<User & { uid: string; role: "pastor" | "leader" }> {
  const authHeader = request.headers.get("authorization")

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new Error("Missing or invalid authorization header")
  }

  const token = authHeader.split("Bearer ")[1]

  try {
    const decodedToken = await adminAuth.verifyIdToken(token)

    // Get user role from custom claims
    const role = decodedToken.role as "pastor" | "leader"

    if (!role) {
      throw new Error("User role not found in token claims")
    }

    return {
      id: decodedToken.uid,
      uid: decodedToken.uid,
      name: decodedToken.name || "",
      email: decodedToken.email || "",
      role,
      createdAt: new Date().toISOString(),
    }
  } catch (error) {
    console.error("Auth verification error:", error)
    throw new Error("Invalid or expired token")
  }
}

// Middleware wrapper for API routes
export function withAuth(handler: (req: AuthenticatedRequest) => Promise<Response>) {
  return async (request: NextRequest): Promise<Response> => {
    try {
      const user = await verifyAuth(request)
      const authenticatedRequest = request as AuthenticatedRequest
      authenticatedRequest.user = user

      return await handler(authenticatedRequest)
    } catch (error) {
      return new Response(JSON.stringify({ error: (error as Error).message }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      })
    }
  }
}

// Role-based access control
export function requireRole(roles: ("pastor" | "leader")[]) {
  return (handler: (req: AuthenticatedRequest) => Promise<Response>) =>
    withAuth(async (req: AuthenticatedRequest): Promise<Response> => {
      if (!roles.includes(req.user.role)) {
        return new Response(JSON.stringify({ error: "Insufficient permissions" }), {
          status: 403,
          headers: { "Content-Type": "application/json" },
        })
      }

      return await handler(req)
    })
}

// Check if user owns resource
export function requireOwnership(getOwnerId: (req: AuthenticatedRequest) => Promise<string>) {
  return (handler: (req: AuthenticatedRequest) => Promise<Response>) =>
    withAuth(async (req: AuthenticatedRequest): Promise<Response> => {
      try {
        const ownerId = await getOwnerId(req)

        if (req.user.role !== "pastor" && req.user.uid !== ownerId) {
          return new Response(JSON.stringify({ error: "Access denied" }), {
            status: 403,
            headers: { "Content-Type": "application/json" },
          })
        }

        return await handler(req)
      } catch (error) {
        return new Response(JSON.stringify({ error: "Resource not found" }), {
          status: 404,
          headers: { "Content-Type": "application/json" },
        })
      }
    })
}
