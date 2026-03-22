import { type NextRequest, NextResponse } from "next/server"
import { userService } from "@/lib/firebase-service"

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    // Find user by email
    const user = await userService.getByEmail(email)
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    // In a real app, you'd verify the password hash
    // For demo purposes, we're using a simple password check
    if (password !== "password") {
      return NextResponse.json({ error: "Invalid password" }, { status: 401 })
    }

    return NextResponse.json(user)
  } catch (error) {
    console.error("Error during login:", error)
    return NextResponse.json({ error: "Login failed" }, { status: 500 })
  }
}
