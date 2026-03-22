import { type NextRequest, NextResponse } from "next/server"
import { reportService } from "@/lib/firebase-service"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const report = await reportService.getById(params.id)
    if (!report) {
      return NextResponse.json({ error: "Report not found" }, { status: 404 })
    }
    return NextResponse.json(report)
  } catch (error) {
    console.error("Error fetching report:", error)
    return NextResponse.json({ error: "Failed to fetch report" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const reportData = await request.json()
    await reportService.update(params.id, reportData)
    return NextResponse.json({ message: "Report updated successfully" })
  } catch (error) {
    console.error("Error updating report:", error)
    return NextResponse.json({ error: "Failed to update report" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await reportService.delete(params.id)
    return NextResponse.json({ message: "Report deleted successfully" })
  } catch (error) {
    console.error("Error deleting report:", error)
    return NextResponse.json({ error: "Failed to delete report" }, { status: 500 })
  }
}
