import { NextResponse } from "next/server"
import { withAuth, requireRole, type AuthenticatedRequest } from "@/lib/auth-middleware"
import { userService } from "@/lib/firebase-service"

// GET /api/users/[id] - Get user by ID
export const GET = withAuth(async (req: AuthenticatedRequest, { params }: { params: { id: string } }) => {
  try {
    // Users can only access their own profile or pastors can access any
    if (req.user.role !== "pastor" && req.user.uid !== params.id) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    const user = await userService.getById(params.id)
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    return NextResponse.json(user)
  } catch (error) {
    console.error("Error fetching user:", error)
    return NextResponse.json({ error: "Failed to fetch user" }, { status: 500 })
  }
})

// PUT /api/users/[id] - Update user
export const PUT = withAuth(async (req: AuthenticatedRequest, { params }: { params: { id: string } }) => {
  try {
    const userData = await req.json()

    // Users can only update their own profile (except role)
    // Pastors can update any user
    if (req.user.role !== "pastor") {
      if (req.user.uid !== params.id) {
        return NextResponse.json({ error: "Access denied" }, { status: 403 })
      }
      // Prevent role changes by non-pastors
      delete userData.role
    }

    await userService.update(params.id, userData)
    return NextResponse.json({ message: "User updated successfully" })
  } catch (error) {
    console.error("Error updating user:", error)
    return NextResponse.json({ error: "Failed to update user" }, { status: 500 })
  }
})

// DELETE /api/users/[id] - Delete user (Pastor only)
export const DELETE = requireRole(["pastor"])(
  async (req: AuthenticatedRequest, { params }: { params: { id: string } }) => {
    try {
      await userService.delete(params.id)
      return NextResponse.json({ message: "User deleted successfully" })
    } catch (error) {
      console.error("Error deleting user:", error)
      return NextResponse.json({ error: "Failed to delete user" }, { status: 500 })
    }
  },
)
