"use client"

import { useAuth } from "@/hooks/use-auth"
import AuthSystem from "./components/auth-system"
import PastorDashboard from "./components/pastor-dashboard"
import LeaderDashboard from "./components/leader-dashboard"
import { Loader2 } from "lucide-react"

export interface User {
  id: string
  name: string
  email: string
  role: "pastor" | "leader"
  createdBy?: string
  createdAt: string
}

export interface Group {
  id: string
  name: string
  type:
    | "Discipleship Group"
    | "Faith Group"
    | "Vibes"
    | "Iron Men"
    | "Women's"
    | "Couples"
    | "Forevermore"
    | "Youth"
    | "Other"
  apprenticeName: string
  memberNames: string[]
  totalMembers: number
  leaderId: string
  createdAt: string
  tags?: string[]
}

export interface Report {
  id: string
  groupId: string
  leaderId: string
  fellowshipDate: string
  activityType: string
  faithBuildingActivity: string
  communityBuildingActivity: string
  scripture: string
  topic: string
  regularAttendeesNames: string[]
  totalRegularAttendees: number
  newAttendees: string[]
  totalNewAttendees: number
  planForNextMeeting: string
  challengesEncountered: string
  photoUrl?: string
  createdAt: string
}

export default function HomePage() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <AuthSystem />
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {user.role === "pastor" ? <PastorDashboard user={user} /> : <LeaderDashboard user={user} />}
    </div>
  )
}
