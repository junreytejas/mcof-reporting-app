import { NextResponse } from "next/server"
import { userService, groupService, reportService, resourceService } from "@/lib/firebase-service"
import { adminAuth } from "@/lib/firebase-admin"
import type { User, Group, Report } from "../../page"
import type { Resource } from "@/lib/firebase-service"

export async function POST() {
  try {
    console.log("🌱 Starting database seeding...")

    // Check if data already exists
    const existingUsers = await userService.getAll()
    if (existingUsers.length > 0) {
      return NextResponse.json({
        message: "Data already seeded",
        userCount: existingUsers.length,
      })
    }

    // Create sample pastor
    console.log("👨‍💼 Creating pastor account...")
    let pastorId: string

    try {
      const pastorAuth = await adminAuth.createUser({
        email: "pastor@church.com",
        password: "password",
        displayName: "Pastor John",
      })

      await adminAuth.setCustomUserClaims(pastorAuth.uid, { role: "pastor" })

      const pastorData: Omit<User, "id"> & { id: string } = {
        id: pastorAuth.uid,
        name: "Pastor John",
        email: "pastor@church.com",
        role: "pastor",
        createdAt: new Date().toISOString(),
      }

      pastorId = await userService.create(pastorData)
      console.log("✅ Pastor account created")
    } catch (error: any) {
      if (error.code === "auth/email-already-exists") {
        console.log("ℹ️ Pastor account already exists in Firebase Auth")
        const existingPastor = await userService.getByEmail("pastor@church.com")
        pastorId = existingPastor?.id || "pastor-fallback"
      } else {
        throw error
      }
    }

    // Create sample leader
    console.log("👥 Creating leader account...")
    let leaderId: string

    try {
      const leaderAuth = await adminAuth.createUser({
        email: "leader@church.com",
        password: "password",
        displayName: "Sarah Johnson",
      })

      await adminAuth.setCustomUserClaims(leaderAuth.uid, { role: "leader" })

      const leaderData: Omit<User, "id"> & { id: string } = {
        id: leaderAuth.uid,
        name: "Sarah Johnson",
        email: "leader@church.com",
        role: "leader",
        createdBy: pastorId,
        createdAt: new Date().toISOString(),
      }

      leaderId = await userService.create(leaderData)
      console.log("✅ Leader account created")
    } catch (error: any) {
      if (error.code === "auth/email-already-exists") {
        console.log("ℹ️ Leader account already exists in Firebase Auth")
        const existingLeader = await userService.getByEmail("leader@church.com")
        leaderId = existingLeader?.id || "leader-fallback"
      } else {
        throw error
      }
    }

    // Create sample groups
    console.log("👥 Creating sample groups...")
    const sampleGroups: Omit<Group, "id">[] = [
      {
        name: "Young Adults Fellowship",
        type: "Faith Group",
        apprenticeName: "Mike Wilson",
        memberNames: ["John Doe", "Jane Smith", "Bob Johnson", "Mary Wilson"],
        totalMembers: 4,
        leaderId: leaderId,
        createdAt: new Date().toISOString(),
        tags: ["youth", "active"],
      },
      {
        name: "Women's Bible Study",
        type: "Women's",
        apprenticeName: "Lisa Brown",
        memberNames: ["Sarah Davis", "Emily Johnson", "Rachel Green"],
        totalMembers: 3,
        leaderId: leaderId,
        createdAt: new Date().toISOString(),
        tags: ["women", "bible-study"],
      },
    ]

    const groupIds = []
    for (const group of sampleGroups) {
      const groupId = await groupService.create(group)
      groupIds.push(groupId)
    }
    console.log(`✅ Created ${groupIds.length} groups`)

    // Create sample reports
    console.log("📊 Creating sample reports...")
    const sampleReports: Omit<Report, "id">[] = [
      {
        groupId: groupIds[0],
        leaderId: leaderId,
        fellowshipDate: "2024-01-15",
        activityType: "Faith Building",
        faithBuildingActivity: "Prayer and worship session",
        communityBuildingActivity: "Icebreaker games and sharing",
        scripture: "John 3:16",
        topic: "God's Love and Salvation",
        regularAttendeesNames: ["John Doe", "Jane Smith"],
        totalRegularAttendees: 2,
        newAttendees: ["Tom Brown"],
        totalNewAttendees: 1,
        planForNextMeeting: "Continue with John's Gospel study",
        challengesEncountered: "Some members arrived late",
        createdAt: new Date().toISOString(),
      },
      {
        groupId: groupIds[1],
        leaderId: leaderId,
        fellowshipDate: "2024-01-20",
        activityType: "Community Building",
        faithBuildingActivity: "Bible study discussion",
        communityBuildingActivity: "Fellowship meal and sharing",
        scripture: "Proverbs 31:10-31",
        topic: "Women of Strength and Character",
        regularAttendeesNames: ["Sarah Davis", "Emily Johnson"],
        totalRegularAttendees: 2,
        newAttendees: ["Rachel Green"],
        totalNewAttendees: 1,
        planForNextMeeting: "Study on biblical women leaders",
        challengesEncountered: "Need more study materials",
        createdAt: new Date().toISOString(),
      },
    ]

    for (const report of sampleReports) {
      await reportService.create(report)
    }
    console.log(`✅ Created ${sampleReports.length} reports`)

    // Create sample resources
    console.log("📚 Creating sample resources...")
    const sampleResources: Omit<Resource, "id">[] = [
      {
        name: "Small Group Leader Training Manual",
        description:
          "Comprehensive guide for new small group leaders covering facilitation techniques, conflict resolution, and spiritual guidance.",
        uploadedDate: new Date().toISOString(),
        resourceLink: "https://drive.google.com/file/d/sample1",
        type: "document",
        category: "Training",
        uploadedBy: pastorId,
      },
      {
        name: "Worship Songs Collection 2024",
        description: "Latest collection of worship songs with chord charts and lyrics for group worship sessions.",
        uploadedDate: new Date().toISOString(),
        resourceLink: "https://drive.google.com/folder/d/sample2",
        type: "document",
        category: "Worship",
        uploadedBy: pastorId,
      },
    ]

    for (const resource of sampleResources) {
      await resourceService.create(resource)
    }
    console.log(`✅ Created ${sampleResources.length} resources`)

    console.log("🎉 Database seeding completed successfully!")

    return NextResponse.json({
      message: "Sample data seeded successfully",
      data: {
        users: 2,
        groups: groupIds.length,
        reports: sampleReports.length,
        resources: sampleResources.length,
      },
    })
  } catch (error) {
    console.error("❌ Error seeding data:", error)
    return NextResponse.json(
      {
        error: "Failed to seed data",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
