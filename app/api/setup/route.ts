import { NextResponse } from "next/server"

export async function POST() {
  try {
    // Call the seed endpoint to set up initial data
    const response = await fetch(`${process.env.VERCEL_URL || "http://localhost:3000"}/api/seed`, {
      method: "POST",
    })

    const result = await response.json()

    return NextResponse.json({
      message: "Setup completed",
      seedResult: result,
      credentials: {
        pastor: "pastor@church.com / password",
        leader: "leader@church.com / password",
      },
    })
  } catch (error) {
    console.error("Setup error:", error)
    return NextResponse.json(
      {
        error: "Setup failed",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
