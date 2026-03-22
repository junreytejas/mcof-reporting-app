"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import type { User, Group, Report } from "../page"

interface PastorAnalyticsProps {
  reports: Report[]
  groups: Group[]
  users: User[]
}

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884D8", "#82CA9D"]

export default function PastorAnalytics({ reports, groups, users }: PastorAnalyticsProps) {
  // Attendance trends over time
  const attendanceTrends = reports
    .sort((a, b) => new Date(a.fellowshipDate).getTime() - new Date(b.fellowshipDate).getTime())
    .map((report) => ({
      date: new Date(report.fellowshipDate).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      regular: report.totalRegularAttendees,
      new: report.totalNewAttendees,
      total: report.totalRegularAttendees + report.totalNewAttendees,
    }))

  // Group type distribution
  const groupTypeData = Object.entries(
    groups.reduce(
      (acc, group) => {
        acc[group.type] = (acc[group.type] || 0) + 1
        return acc
      },
      {} as Record<string, number>,
    ),
  ).map(([type, count]) => ({ type, count }))

  // Leader performance
  const leaderData = users
    .filter((u) => u.role === "leader")
    .map((leader) => {
      const leaderReports = reports.filter((r) => r.leaderId === leader.id)
      const leaderGroups = groups.filter((g) => g.leaderId === leader.id)
      return {
        name: leader.name,
        reports: leaderReports.length,
        groups: leaderGroups.length,
        totalAttendance: leaderReports.reduce((sum, r) => sum + r.totalRegularAttendees + r.totalNewAttendees, 0),
      }
    })

  // Monthly activity
  const monthlyData = reports.reduce(
    (acc, report) => {
      const month = new Date(report.fellowshipDate).toLocaleDateString("en-US", { year: "numeric", month: "short" })
      if (!acc[month]) {
        acc[month] = { month, reports: 0, attendance: 0 }
      }
      acc[month].reports += 1
      acc[month].attendance += report.totalRegularAttendees + report.totalNewAttendees
      return acc
    },
    {} as Record<string, { month: string; reports: number; attendance: number }>,
  )

  const monthlyActivity = Object.values(monthlyData).sort(
    (a, b) => new Date(a.month).getTime() - new Date(b.month).getTime(),
  )

  return (
    <div className="space-y-6">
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

        {/* Group Types */}
        <Card>
          <CardHeader>
            <CardTitle>Group Types Distribution</CardTitle>
            <CardDescription>Breakdown of different group types</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                count: { label: "Groups", color: "hsl(var(--chart-3))" },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={groupTypeData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ type, count }) => `${type}: ${count}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {groupTypeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} />
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Leader Performance */}
        <Card>
          <CardHeader>
            <CardTitle>Leader Performance</CardTitle>
            <CardDescription>Reports submitted by each leader</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                reports: { label: "Reports", color: "hsl(var(--chart-4))" },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={leaderData} layout="horizontal">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={100} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="reports" fill="var(--color-reports)" />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Monthly Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Monthly Activity</CardTitle>
            <CardDescription>Reports and attendance by month</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                reports: { label: "Reports", color: "hsl(var(--chart-5))" },
                attendance: { label: "Attendance", color: "hsl(var(--chart-1))" },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyActivity}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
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
    </div>
  )
}
