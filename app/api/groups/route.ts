import { NextResponse } from "next/server"
import { withAuth, type AuthenticatedRequest } from "@/lib/auth-middleware"
import { groupService } from "@/lib/firebase-service"

// GET /api/groups - Get groups
export const GET = withAuth(async (req: AuthenticatedRequest) => {
  try {
    const { searchParams } = new URL(req.url)
    const leaderId = searchParams.get("leaderId")

    let groups
    if (req.user.role === "pastor") {
      // Pastors can see all groups or filter by leader
      groups = leaderId ? await groupService.getByLeaderId(leaderId) : await groupService.getAll()
    } else {
      // Leaders can only see their own groups
      groups = await groupService.getByLeaderId(req.user.uid)
    }

    return NextResponse.json(groups)
  } catch (error) {
    console.error("Error fetching groups:", error)
    return NextResponse.json({ error: "Failed to fetch groups" }, { status: 500 })
  }
})

// POST /api/groups - Create new group
export const POST = withAuth(async (req: AuthenticatedRequest) => {
  try {
    const groupData = await req.json()

    // Leaders can only create groups for themselves
    if (req.user.role === "leader") {
      groupData.leaderId = req.user.uid
    }

    // Pastors can create groups for any leader
    if (req.user.role === "pastor" && !groupData.leaderId) {
      return NextResponse.json({ error: "Leader ID is required" }, { status: 400 })
    }

    const groupId = await groupService.create(groupData)
    return NextResponse.json({ id: groupId, ...groupData }, { status: 201 })
  } catch (error) {
    console.error("Error creating group:", error)
    return NextResponse.json({ error: "Failed to create group" }, { status: 500 })
  }
})
