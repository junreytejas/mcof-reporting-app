import { NextResponse } from "next/server"
import { requireRole, type AuthenticatedRequest } from "@/lib/auth-middleware"
import { userService } from "@/lib/firebase-service"

// GET /api/users - Get all users (Pastor only)
export const GET = requireRole(["pastor"])(async (req: AuthenticatedRequest) => {
  try {
    const users = await userService.getAll()
    return NextResponse.json(users)
  } catch (error) {
    console.error("Error fetching users:", error)
    return NextResponse.json({ error: "Failed to fetch users" }, { status: 500 })
  }
})

// POST /api/users - Create new user (Pastor only)
export const POST = requireRole(["pastor"])(async (req: AuthenticatedRequest) => {
  try {
    const userData = await req.json()

    // Ensure the creator is set to the current user
    userData.createdBy = req.user.uid

    const userId = await userService.create(userData)
    return NextResponse.json({ id: userId, ...userData }, { status: 201 })
  } catch (error) {
    console.error("Error creating user:", error)
    return NextResponse.json({ error: "Failed to create user" }, { status: 500 })
  }
})
