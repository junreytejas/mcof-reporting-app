import { type NextRequest, NextResponse } from "next/server"
import { resourceService } from "@/lib/firebase-service"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get("category")

    const resources = category ? await resourceService.getByCategory(category) : await resourceService.getAll()

    return NextResponse.json(resources)
  } catch (error) {
    console.error("Error fetching resources:", error)
    return NextResponse.json({ error: "Failed to fetch resources" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const resourceData = await request.json()
    const resourceId = await resourceService.create(resourceData)
    return NextResponse.json({ id: resourceId, ...resourceData }, { status: 201 })
  } catch (error) {
    console.error("Error creating resource:", error)
    return NextResponse.json({ error: "Failed to create resource" }, { status: 500 })
  }
}
