import { NextResponse } from "next/server"
import { withAuth, requireOwnership, type AuthenticatedRequest } from "@/lib/auth-middleware"
import { groupService } from "@/lib/firebase-service"

// GET /api/groups/[id] - Get group by ID
export const GET = withAuth(async (req: AuthenticatedRequest, { params }: { params: { id: string } }) => {
  try {
    const group = await groupService.getById(params.id)
    if (!group) {
      return NextResponse.json({ error: "Group not found" }, { status: 404 })
    }

    // Check access permissions
    if (req.user.role !== "pastor" && group.leaderId !== req.user.uid) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 })
    }

    return NextResponse.json(group)
  } catch (error) {
    console.error("Error fetching group:", error)
    return NextResponse.json({ error: "Failed to fetch group" }, { status: 500 })
  }
})

// PUT /api/groups/[id] - Update group
export const PUT = requireOwnership(async (req: AuthenticatedRequest) => {
  const { searchParams } = new URL(req.url)
  const groupId = searchParams.get("id")
  if (!groupId) throw new Error("Group ID required")

  const group = await groupService.getById(groupId)
  if (!group) throw new Error("Group not found")

  return group.leaderId
})(async (req: AuthenticatedRequest, { params }: { params: { id: string } }) => {
  try {
    const groupData = await req.json()

    // Prevent changing the leader ID
    delete groupData.leaderId

    await groupService.update(params.id, groupData)
    return NextResponse.json({ message: "Group updated successfully" })
  } catch (error) {
    console.error("Error updating group:", error)
    return NextResponse.json({ error: "Failed to update group" }, { status: 500 })
  }
})

// DELETE /api/groups/[id] - Delete group
export const DELETE = requireOwnership(async (req: AuthenticatedRequest) => {
  const { searchParams } = new URL(req.url)
  const groupId = searchParams.get("id")
  if (!groupId) throw new Error("Group ID required")

  const group = await groupService.getById(groupId)
  if (!group) throw new Error("Group not found")

  return group.leaderId
})(async (req: AuthenticatedRequest, { params }: { params: { id: string } }) => {
  try {
    await groupService.delete(params.id)
    return NextResponse.json({ message: "Group deleted successfully" })
  } catch (error) {
    console.error("Error deleting group:", error)
    return NextResponse.json({ error: "Failed to delete group" }, { status: 500 })
  }
})
