import { type NextRequest, NextResponse } from "next/server"
import { resourceService } from "@/lib/firebase-service"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const resource = await resourceService.getById(params.id)
    if (!resource) {
      return NextResponse.json({ error: "Resource not found" }, { status: 404 })
    }
    return NextResponse.json(resource)
  } catch (error) {
    console.error("Error fetching resource:", error)
    return NextResponse.json({ error: "Failed to fetch resource" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const resourceData = await request.json()
    await resourceService.update(params.id, resourceData)
    return NextResponse.json({ message: "Resource updated successfully" })
  } catch (error) {
    console.error("Error updating resource:", error)
    return NextResponse.json({ error: "Failed to update resource" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await resourceService.delete(params.id)
    return NextResponse.json({ message: "Resource deleted successfully" })
  } catch (error) {
    console.error("Error deleting resource:", error)
    return NextResponse.json({ error: "Failed to delete resource" }, { status: 500 })
  }
}
