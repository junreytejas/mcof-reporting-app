"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Users, UserPlus, BarChart3, LogOut, Filter, Home } from "lucide-react"
import type { User, Group, Report } from "../page"
import PastorAnalytics from "./pastor-analytics"
import { useMobile } from "@/hooks/use-mobile"

interface PastorDashboardProps {
  user: User
  onLogout: () => void
}

export default function PastorDashboard({ user, onLogout }: PastorDashboardProps) {
  const [activeTab, setActiveTab] = useState("overview")
  const [users, setUsers] = useState<User[]>([])
  const [groups, setGroups] = useState<Group[]>([])
  const [reports, setReports] = useState<Report[]>([])
  const [newLeaderForm, setNewLeaderForm] = useState({ name: "", email: "" })
  const [filterBy, setFilterBy] = useState<"all" | "group" | "leader" | "tag">("all")
  const [filterValue, setFilterValue] = useState("")

  useEffect(() => {
    loadData()
  }, [])

  const loadData = () => {
    const storedUsers = JSON.parse(localStorage.getItem("users") || "[]")
    const storedGroups = JSON.parse(localStorage.getItem("groups") || "[]")
    const storedReports = JSON.parse(localStorage.getItem("reports") || "[]")

    setUsers(storedUsers)
    setGroups(storedGroups)
    setReports(storedReports)

    // Add sample data if empty
    if (storedUsers.length <= 1) {
      // Only pastor exists
      const sampleLeader: User = {
        id: "leader-1",
        name: "Sarah Johnson",
        email: "leader@church.com",
        role: "leader",
        createdBy: user.id,
        createdAt: new Date().toISOString(),
      }
      const updatedUsers = [...storedUsers, sampleLeader]
      setUsers(updatedUsers)
      localStorage.setItem("users", JSON.stringify(updatedUsers))
    }
  }

  const createLeader = (e: React.FormEvent) => {
    e.preventDefault()
    const newLeader: User = {
      id: `leader-${Date.now()}`,
      name: newLeaderForm.name,
      email: newLeaderForm.email,
      role: "leader",
      createdBy: user.id,
      createdAt: new Date().toISOString(),
    }

    const updatedUsers = [...users, newLeader]
    setUsers(updatedUsers)
    localStorage.setItem("users", JSON.stringify(updatedUsers))
    setNewLeaderForm({ name: "", email: "" })
  }

  const getFilteredReports = () => {
    if (filterBy === "all" || !filterValue) return reports

    return reports.filter((report) => {
      switch (filterBy) {
        case "group":
          const group = groups.find((g) => g.id === report.groupId)
          return group?.name.toLowerCase().includes(filterValue.toLowerCase())
        case "leader":
          const leader = users.find((u) => u.id === report.leaderId)
          return leader?.name.toLowerCase().includes(filterValue.toLowerCase())
        case "tag":
          const reportGroup = groups.find((g) => g.id === report.groupId)
          return reportGroup?.tags?.some((tag) => tag.toLowerCase().includes(filterValue.toLowerCase()))
        default:
          return true
      }
    })
  }

  const leaders = users.filter((u) => u.role === "leader")
  const filteredReports = getFilteredReports()

  const isMobile = useMobile()

  // Mobile Quick Actions Grid
  if (isMobile) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Pastor Dashboard</h1>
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
              <Home className="h-8 w-8 text-blue-600 mb-2" />
              <h3 className="font-semibold text-sm">Overview</h3>
              <p className="text-xs text-gray-600 mt-1">Dashboard summary</p>
            </CardContent>
          </Card>

          <Card
            className={`cursor-pointer transition-colors ${activeTab === "leaders" ? "bg-blue-50 border-blue-200" : "hover:bg-gray-50"}`}
            onClick={() => setActiveTab("leaders")}
          >
            <CardContent className="flex flex-col items-center justify-center p-6 text-center">
              <UserPlus className="h-8 w-8 text-green-600 mb-2" />
              <h3 className="font-semibold text-sm">Leaders</h3>
              <p className="text-xs text-gray-600 mt-1">Manage leaders</p>
            </CardContent>
          </Card>

          <Card
            className={`cursor-pointer transition-colors ${activeTab === "reports" ? "bg-blue-50 border-blue-200" : "hover:bg-gray-50"}`}
            onClick={() => setActiveTab("reports")}
          >
            <CardContent className="flex flex-col items-center justify-center p-6 text-center">
              <Filter className="h-8 w-8 text-purple-600 mb-2" />
              <h3 className="font-semibold text-sm">Reports</h3>
              <p className="text-xs text-gray-600 mt-1">View all reports</p>
            </CardContent>
          </Card>

          <Card
            className={`cursor-pointer transition-colors ${activeTab === "analytics" ? "bg-blue-50 border-blue-200" : "hover:bg-gray-50"}`}
            onClick={() => setActiveTab("analytics")}
          >
            <CardContent className="flex flex-col items-center justify-center p-6 text-center">
              <BarChart3 className="h-8 w-8 text-orange-600 mb-2" />
              <h3 className="font-semibold text-sm">Analytics</h3>
              <p className="text-xs text-gray-600 mt-1">View insights</p>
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
                    <CardTitle className="text-sm font-medium">Total Leaders</CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{leaders.length}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Active Groups</CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{groups.length}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Reports</CardTitle>
                    <BarChart3 className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{reports.length}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Members</CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {groups.reduce((sum, group) => sum + group.totalMembers, 0)}
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Recent Reports</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {reports.slice(0, 5).map((report) => {
                      const group = groups.find((g) => g.id === report.groupId)
                      const leader = users.find((u) => u.id === report.leaderId)
                      return (
                        <div key={report.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <p className="font-medium">{group?.name}</p>
                            <p className="text-sm text-gray-600">by {leader?.name}</p>
                          </div>
                          <Badge variant="outline">{new Date(report.fellowshipDate).toLocaleDateString()}</Badge>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Group Types Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {Object.entries(
                      groups.reduce(
                        (acc, group) => {
                          acc[group.type] = (acc[group.type] || 0) + 1
                          return acc
                        },
                        {} as Record<string, number>,
                      ),
                    ).map(([type, count]) => (
                      <div key={type} className="flex justify-between items-center">
                        <span>{type}</span>
                        <Badge>{count}</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "leaders" && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <UserPlus className="h-5 w-5" />
                    Create New Leader
                  </CardTitle>
                  <CardDescription>Add a new leader to the system</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={createLeader} className="space-y-4">
                    <div>
                      <Label htmlFor="name">Full Name</Label>
                      <Input
                        id="name"
                        value={newLeaderForm.name}
                        onChange={(e) => setNewLeaderForm({ ...newLeaderForm, name: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="email">Email Address</Label>
                      <Input
                        id="email"
                        type="email"
                        value={newLeaderForm.email}
                        onChange={(e) => setNewLeaderForm({ ...newLeaderForm, email: e.target.value })}
                        required
                      />
                    </div>
                    <Button type="submit" className="w-full">
                      Create Leader Account
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Current Leaders</CardTitle>
                  <CardDescription>Manage existing leader accounts</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {leaders.map((leader) => {
                      const leaderGroups = groups.filter((g) => g.leaderId === leader.id)
                      return (
                        <div key={leader.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <p className="font-medium">{leader.name}</p>
                            <p className="text-sm text-gray-600">{leader.email}</p>
                            <p className="text-xs text-gray-500">{leaderGroups.length} groups</p>
                          </div>
                          <Badge variant="secondary">Leader</Badge>
                        </div>
                      )
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "reports" && (
            <Card>
              <CardHeader>
                <CardTitle>All Reports</CardTitle>
                <CardDescription>Filter and view reports from all groups</CardDescription>
                <div className="flex flex-col gap-4 mt-4">
                  <Select value={filterBy} onValueChange={(value: any) => setFilterBy(value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Filter by..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Reports</SelectItem>
                      <SelectItem value="group">By Group</SelectItem>
                      <SelectItem value="leader">By Leader</SelectItem>
                      <SelectItem value="tag">By Tag</SelectItem>
                    </SelectContent>
                  </Select>
                  {filterBy !== "all" && (
                    <Input
                      placeholder={`Enter ${filterBy}...`}
                      value={filterValue}
                      onChange={(e) => setFilterValue(e.target.value)}
                    />
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {filteredReports.map((report) => {
                    const group = groups.find((g) => g.id === report.groupId)
                    const leader = users.find((u) => u.id === report.leaderId)
                    return (
                      <div key={report.id} className="p-4 border rounded-lg">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h3 className="font-semibold">{group?.name}</h3>
                            <p className="text-sm text-gray-600">Led by {leader?.name}</p>
                          </div>
                          <Badge variant="outline">{new Date(report.fellowshipDate).toLocaleDateString()}</Badge>
                        </div>
                        <div className="grid grid-cols-1 gap-2 text-sm">
                          <div>
                            <span className="font-medium">Topic:</span> {report.topic}
                          </div>
                          <div>
                            <span className="font-medium">Activity:</span> {report.activityType}
                          </div>
                          <div>
                            <span className="font-medium">Regular Attendees:</span> {report.totalRegularAttendees}
                          </div>
                          <div>
                            <span className="font-medium">New Attendees:</span> {report.totalNewAttendees}
                          </div>
                        </div>
                        {report.challengesEncountered && (
                          <div className="mt-2 text-sm">
                            <span className="font-medium">Challenges:</span> {report.challengesEncountered}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "analytics" && <PastorAnalytics reports={reports} groups={groups} users={users} />}
        </div>
      </div>
    )
  }

  // Desktop Tabs Layout
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Pastor Dashboard</h1>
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
            <BarChart3 className="h-4 w-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="leaders" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Leaders
          </TabsTrigger>
          <TabsTrigger value="reports" className="flex items-center gap-2">
            <Filter className="h-4 w-4" />
            Reports
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Analytics
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Leaders</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{leaders.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Groups</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{groups.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Reports</CardTitle>
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{reports.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Members</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{groups.reduce((sum, group) => sum + group.totalMembers, 0)}</div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Reports</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {reports.slice(0, 5).map((report) => {
                    const group = groups.find((g) => g.id === report.groupId)
                    const leader = users.find((u) => u.id === report.leaderId)
                    return (
                      <div key={report.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <p className="font-medium">{group?.name}</p>
                          <p className="text-sm text-gray-600">by {leader?.name}</p>
                        </div>
                        <Badge variant="outline">{new Date(report.fellowshipDate).toLocaleDateString()}</Badge>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Group Types Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {Object.entries(
                    groups.reduce(
                      (acc, group) => {
                        acc[group.type] = (acc[group.type] || 0) + 1
                        return acc
                      },
                      {} as Record<string, number>,
                    ),
                  ).map(([type, count]) => (
                    <div key={type} className="flex justify-between items-center">
                      <span>{type}</span>
                      <Badge>{count}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="leaders">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserPlus className="h-5 w-5" />
                  Create New Leader
                </CardTitle>
                <CardDescription>Add a new leader to the system</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={createLeader} className="space-y-4">
                  <div>
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      value={newLeaderForm.name}
                      onChange={(e) => setNewLeaderForm({ ...newLeaderForm, name: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      value={newLeaderForm.email}
                      onChange={(e) => setNewLeaderForm({ ...newLeaderForm, email: e.target.value })}
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full">
                    Create Leader Account
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Current Leaders</CardTitle>
                <CardDescription>Manage existing leader accounts</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {leaders.map((leader) => {
                    const leaderGroups = groups.filter((g) => g.leaderId === leader.id)
                    return (
                      <div key={leader.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <p className="font-medium">{leader.name}</p>
                          <p className="text-sm text-gray-600">{leader.email}</p>
                          <p className="text-xs text-gray-500">{leaderGroups.length} groups</p>
                        </div>
                        <Badge variant="secondary">Leader</Badge>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="reports">
          <Card>
            <CardHeader>
              <CardTitle>All Reports</CardTitle>
              <CardDescription>Filter and view reports from all groups</CardDescription>
              <div className="flex gap-4 mt-4">
                <Select value={filterBy} onValueChange={(value: any) => setFilterBy(value)}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Filter by..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Reports</SelectItem>
                    <SelectItem value="group">By Group</SelectItem>
                    <SelectItem value="leader">By Leader</SelectItem>
                    <SelectItem value="tag">By Tag</SelectItem>
                  </SelectContent>
                </Select>
                {filterBy !== "all" && (
                  <Input
                    placeholder={`Enter ${filterBy}...`}
                    value={filterValue}
                    onChange={(e) => setFilterValue(e.target.value)}
                    className="w-[200px]"
                  />
                )}
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredReports.map((report) => {
                  const group = groups.find((g) => g.id === report.groupId)
                  const leader = users.find((u) => u.id === report.leaderId)
                  return (
                    <div key={report.id} className="p-4 border rounded-lg">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="font-semibold">{group?.name}</h3>
                          <p className="text-sm text-gray-600">Led by {leader?.name}</p>
                        </div>
                        <Badge variant="outline">{new Date(report.fellowshipDate).toLocaleDateString()}</Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="font-medium">Topic:</span> {report.topic}
                        </div>
                        <div>
                          <span className="font-medium">Activity:</span> {report.activityType}
                        </div>
                        <div>
                          <span className="font-medium">Regular Attendees:</span> {report.totalRegularAttendees}
                        </div>
                        <div>
                          <span className="font-medium">New Attendees:</span> {report.totalNewAttendees}
                        </div>
                      </div>
                      {report.challengesEncountered && (
                        <div className="mt-2 text-sm">
                          <span className="font-medium">Challenges:</span> {report.challengesEncountered}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics">
          <PastorAnalytics reports={reports} groups={groups} users={users} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
