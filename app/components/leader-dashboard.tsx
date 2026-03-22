"use client"

import { useState, useEffect } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Plus, FileText, LogOut, BarChart3, BookOpen } from "lucide-react"
import type { User, Group, Report } from "../page"
import GroupManagement from "./group-management"
import ReportsAndAnalytics from "./reports-and-analytics"
import ResourcesLibrary from "./resources-library"
import { useMobile } from "@/hooks/use-mobile"

interface LeaderDashboardProps {
  user: User
  onLogout: () => void
}

export default function LeaderDashboard({ user, onLogout }: LeaderDashboardProps) {
  const [activeTab, setActiveTab] = useState("overview")
  const [groups, setGroups] = useState<Group[]>([])
  const [reports, setReports] = useState<Report[]>([])

  useEffect(() => {
    loadData()
  }, [])

  const loadData = () => {
    const storedGroups = JSON.parse(localStorage.getItem("groups") || "[]")
    const storedReports = JSON.parse(localStorage.getItem("reports") || "[]")

    const myGroups = storedGroups.filter((g: Group) => g.leaderId === user.id)
    const myReports = storedReports.filter((r: Report) => r.leaderId === user.id)

    setGroups(myGroups)
    setReports(myReports)
  }

  const totalMembers = groups.reduce((sum, group) => sum + group.totalMembers, 0)
  const recentReports = reports.slice(0, 5)

  const isMobile = useMobile()

  // Mobile Quick Actions Grid
  if (isMobile) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Leader Dashboard</h1>
            <p className="text-base text-gray-600">Welcome back, {user.name}</p>
          </div>
          <Button variant="outline" onClick={onLogout} size="sm">
            <LogOut className="h-4 w-4 mr-2" />
            Sign Out
          </Button>
        </div>

        {/* Quick Actions Grid for Mobile */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <Card
            className={`cursor-pointer transition-colors ${activeTab === "overview" ? "bg-blue-50 border-blue-200" : "hover:bg-gray-50"}`}
            onClick={() => setActiveTab("overview")}
          >
            <CardContent className="flex flex-col items-center justify-center p-6 text-center">
              <Users className="h-8 w-8 text-blue-600 mb-2" />
              <h3 className="font-semibold text-sm">Overview</h3>
              <p className="text-xs text-gray-600 mt-1">Dashboard summary</p>
            </CardContent>
          </Card>

          <Card
            className={`cursor-pointer transition-colors ${activeTab === "groups" ? "bg-blue-50 border-blue-200" : "hover:bg-gray-50"}`}
            onClick={() => setActiveTab("groups")}
          >
            <CardContent className="flex flex-col items-center justify-center p-6 text-center">
              <Plus className="h-8 w-8 text-green-600 mb-2" />
              <h3 className="font-semibold text-sm">Groups</h3>
              <p className="text-xs text-gray-600 mt-1">Manage groups</p>
            </CardContent>
          </Card>

          <Card
            className={`cursor-pointer transition-colors ${activeTab === "reports" ? "bg-blue-50 border-blue-200" : "hover:bg-gray-50"}`}
            onClick={() => setActiveTab("reports")}
          >
            <CardContent className="flex flex-col items-center justify-center p-6 text-center">
              <BarChart3 className="h-8 w-8 text-purple-600 mb-2" />
              <h3 className="font-semibold text-sm">Reports</h3>
              <p className="text-xs text-gray-600 mt-1">Submit & analyze</p>
            </CardContent>
          </Card>

          <Card
            className={`cursor-pointer transition-colors ${activeTab === "resources" ? "bg-blue-50 border-blue-200" : "hover:bg-gray-50"}`}
            onClick={() => setActiveTab("resources")}
          >
            <CardContent className="flex flex-col items-center justify-center p-6 text-center">
              <BookOpen className="h-8 w-8 text-orange-600 mb-2" />
              <h3 className="font-semibold text-sm">Resources</h3>
              <p className="text-xs text-gray-600 mt-1">Library & files</p>
            </CardContent>
          </Card>
        </div>

        {/* Tab Content */}
        <div>
          {activeTab === "overview" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">My Groups</CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{groups.length}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Members</CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{totalMembers}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Reports Submitted</CardTitle>
                    <FileText className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{reports.length}</div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>My Groups</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {groups.map((group) => (
                      <div key={group.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <p className="font-medium">{group.name}</p>
                          <p className="text-sm text-gray-600">{group.type}</p>
                          <p className="text-xs text-gray-500">{group.totalMembers} members</p>
                        </div>
                      </div>
                    ))}
                    {groups.length === 0 && <p className="text-gray-500 text-center py-4">No groups created yet</p>}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Recent Reports</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {recentReports.map((report) => {
                      const group = groups.find((g) => g.id === report.groupId)
                      return (
                        <div key={report.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <p className="font-medium">{group?.name}</p>
                            <p className="text-sm text-gray-600">{report.topic}</p>
                          </div>
                          <p className="text-xs text-gray-500">
                            {new Date(report.fellowshipDate).toLocaleDateString()}
                          </p>
                        </div>
                      )
                    })}
                    {reports.length === 0 && <p className="text-gray-500 text-center py-4">No reports submitted yet</p>}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "groups" && <GroupManagement user={user} onGroupsUpdate={loadData} />}
          {activeTab === "reports" && (
            <ReportsAndAnalytics user={user} groups={groups} reports={reports} onReportSubmit={loadData} />
          )}
          {activeTab === "resources" && <ResourcesLibrary />}
        </div>
      </div>
    )
  }

  // Desktop Tabs Layout
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Leader Dashboard</h1>
          <p className="text-lg text-gray-600">Welcome back, {user.name}</p>
        </div>
        <Button variant="outline" onClick={onLogout}>
          <LogOut className="h-4 w-4 mr-2" />
          Sign Out
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4 mb-8">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="groups" className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Groups
          </TabsTrigger>
          <TabsTrigger value="reports" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Reports & Analytics
          </TabsTrigger>
          <TabsTrigger value="resources" className="flex items-center gap-2">
            <BookOpen className="h-4 w-4" />
            Resources
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">My Groups</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{groups.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Members</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalMembers}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Reports Submitted</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{reports.length}</div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>My Groups</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {groups.map((group) => (
                    <div key={group.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">{group.name}</p>
                        <p className="text-sm text-gray-600">{group.type}</p>
                        <p className="text-xs text-gray-500">{group.totalMembers} members</p>
                      </div>
                    </div>
                  ))}
                  {groups.length === 0 && <p className="text-gray-500 text-center py-4">No groups created yet</p>}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Reports</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentReports.map((report) => {
                    const group = groups.find((g) => g.id === report.groupId)
                    return (
                      <div key={report.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <p className="font-medium">{group?.name}</p>
                          <p className="text-sm text-gray-600">{report.topic}</p>
                        </div>
                        <p className="text-xs text-gray-500">{new Date(report.fellowshipDate).toLocaleDateString()}</p>
                      </div>
                    )
                  })}
                  {reports.length === 0 && <p className="text-gray-500 text-center py-4">No reports submitted yet</p>}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="groups">
          <GroupManagement user={user} onGroupsUpdate={loadData} />
        </TabsContent>

        <TabsContent value="reports">
          <ReportsAndAnalytics user={user} groups={groups} reports={reports} onReportSubmit={loadData} />
        </TabsContent>

        <TabsContent value="resources">
          <ResourcesLibrary />
        </TabsContent>
      </Tabs>
    </div>
  )
}
