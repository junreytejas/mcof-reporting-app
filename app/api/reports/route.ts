import { type NextRequest, NextResponse } from "next/server"
import { reportService } from "@/lib/firebase-service"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const leaderId = searchParams.get("leaderId")
    const groupId = searchParams.get("groupId")

    let reports
    if (leaderId) {
      reports = await reportService.getByLeaderId(leaderId)
    } else if (groupId) {
      reports = await reportService.getByGroupId(groupId)
    } else {
      reports = await reportService.getAll()
    }

    return NextResponse.json(reports)
  } catch (error) {
    console.error("Error fetching reports:", error)
    return NextResponse.json({ error: "Failed to fetch reports" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const reportData = await request.json()
    const reportId = await reportService.create(reportData)
    return NextResponse.json({ id: reportId, ...reportData }, { status: 201 })
  } catch (error) {
    console.error("Error creating report:", error)
    return NextResponse.json({ error: "Failed to create report" }, { status: 500 })
  }
}
