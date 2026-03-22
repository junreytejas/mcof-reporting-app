"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts"
import { CalendarDays, Users, TrendingUp, UserPlus } from "lucide-react"
import type { Group, Report } from "../page"

interface LeaderAnalyticsProps {
  reports: Report[]
  groups: Group[]
}

export default function LeaderAnalytics({ reports, groups }: LeaderAnalyticsProps) {
  // Calculate summary stats
  const totalReports = reports.length
  const totalRegularAttendees = reports.reduce((sum, r) => sum + r.totalRegularAttendees, 0)
  const totalNewAttendees = reports.reduce((sum, r) => sum + r.totalNewAttendees, 0)
  const averageAttendance =
    totalReports > 0 ? Math.round((totalRegularAttendees + totalNewAttendees) / totalReports) : 0

  // Attendance trends over time
  const attendanceTrends = reports
    .sort((a, b) => new Date(a.fellowshipDate).getTime() - new Date(b.fellowshipDate).getTime())
    .map((report) => {
      const group = groups.find((g) => g.id === report.groupId)
      return {
        date: new Date(report.fellowshipDate).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        regular: report.totalRegularAttendees,
        new: report.totalNewAttendees,
        total: report.totalRegularAttendees + report.totalNewAttendees,
        group: group?.name || "Unknown",
      }
    })

  // Group performance
  const groupPerformance = groups.map((group) => {
    const groupReports = reports.filter((r) => r.groupId === group.id)
    const totalAttendance = groupReports.reduce((sum, r) => sum + r.totalRegularAttendees + r.totalNewAttendees, 0)
    return {
      name: group.name,
      reports: groupReports.length,
      attendance: totalAttendance,
      avgAttendance: groupReports.length > 0 ? Math.round(totalAttendance / groupReports.length) : 0,
    }
  })

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Reports</CardTitle>
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalReports}</div>
            <p className="text-xs text-muted-foreground">Reports submitted</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Regular Attendees</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalRegularAttendees}</div>
            <p className="text-xs text-muted-foreground">Across all meetings</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">New Attendees</CardTitle>
            <UserPlus className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalNewAttendees}</div>
            <p className="text-xs text-muted-foreground">New people reached</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Attendance</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{averageAttendance}</div>
            <p className="text-xs text-muted-foreground">People per meeting</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Attendance Trends */}
        <Card>
          <CardHeader>
            <CardTitle>Attendance Trends</CardTitle>
            <CardDescription>Regular vs new attendees over time</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                regular: { label: "Regular", color: "hsl(var(--chart-1))" },
                new: { label: "New", color: "hsl(var(--chart-2))" },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={attendanceTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line type="monotone" dataKey="regular" stroke="var(--color-regular)" strokeWidth={2} />
                  <Line type="monotone" dataKey="new" stroke="var(--color-new)" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Group Performance */}
        <Card>
          <CardHeader>
            <CardTitle>Group Performance</CardTitle>
            <CardDescription>Reports and attendance by group</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                reports: { label: "Reports", color: "hsl(var(--chart-3))" },
                attendance: { label: "Total Attendance", color: "hsl(var(--chart-4))" },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={groupPerformance}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="reports" fill="var(--color-reports)" />
                  <Bar dataKey="attendance" fill="var(--color-attendance)" />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Reports</CardTitle>
          <CardDescription>Your latest fellowship reports</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {reports
              .sort((a, b) => new Date(b.fellowshipDate).getTime() - new Date(a.fellowshipDate).getTime())
              .slice(0, 5)
              .map((report) => {
                const group = groups.find((g) => g.id === report.groupId)
                return (
                  <div key={report.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="space-y-1">
                      <p className="font-medium">{group?.name}</p>
                      <p className="text-sm text-gray-600">{report.topic}</p>
                      <p className="text-xs text-gray-500">{new Date(report.fellowshipDate).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-4 text-sm">
                        <div>
                          <span className="font-medium">{report.totalRegularAttendees}</span>
                          <span className="text-gray-500"> regular</span>
                        </div>
                        <div>
                          <span className="font-medium">{report.totalNewAttendees}</span>
                          <span className="text-gray-500"> new</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            {reports.length === 0 && <p className="text-gray-500 text-center py-4">No reports submitted yet</p>}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
