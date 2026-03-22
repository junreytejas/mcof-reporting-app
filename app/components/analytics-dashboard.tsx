"use client"

import { useState, useEffect } from "react"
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
import { CalendarDays, Users, MessageSquare, TrendingUp } from "lucide-react"
import { Badge } from "@/components/ui/badge"

interface MeetingRecord {
  id: number
  location: string
  attendees: number
  topic: string
  date: string
  notes?: string
}

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884D8", "#82CA9D"]

export default function AnalyticsDashboard() {
  const [meetingData, setMeetingData] = useState<MeetingRecord[]>([])

  useEffect(() => {
    // Load data from localStorage and add sample data if empty
    const storedData = JSON.parse(localStorage.getItem("meetingData") || "[]")

    if (storedData.length === 0) {
      // Add sample data for demonstration
      const sampleData = [
        { id: 1, location: "Fellowship Hall", attendees: 12, topic: "Prayer and Worship", date: "2024-01-15" },
        { id: 2, location: "Community Center", attendees: 8, topic: "Bible Study - Romans", date: "2024-01-22" },
        { id: 3, location: "Smith's House", attendees: 15, topic: "Youth Ministry Planning", date: "2024-01-29" },
        { id: 4, location: "Fellowship Hall", attendees: 10, topic: "Community Service", date: "2024-02-05" },
        { id: 5, location: "Johnson's House", attendees: 6, topic: "Prayer and Fellowship", date: "2024-02-12" },
        { id: 6, location: "Fellowship Hall", attendees: 14, topic: "Bible Study - John", date: "2024-02-19" },
        { id: 7, location: "Community Center", attendees: 11, topic: "Outreach Planning", date: "2024-02-26" },
        { id: 8, location: "Fellowship Hall", attendees: 13, topic: "Worship and Praise", date: "2024-03-05" },
      ]
      localStorage.setItem("meetingData", JSON.stringify(sampleData))
      setMeetingData(sampleData)
    } else {
      setMeetingData(storedData)
    }
  }, [])

  // Calculate analytics
  const totalMeetings = meetingData.length
  const totalAttendees = meetingData.reduce((sum, meeting) => sum + meeting.attendees, 0)
  const averageAttendance = totalMeetings > 0 ? Math.round(totalAttendees / totalMeetings) : 0

  // Attendance trends over time
  const attendanceTrends = meetingData
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .map((meeting) => ({
      date: new Date(meeting.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      attendees: meeting.attendees,
      location: meeting.location,
    }))

  // Popular topics
  const topicCounts = meetingData.reduce(
    (acc, meeting) => {
      const topic = meeting.topic.split(" - ")[0] // Get main topic before any dash
      acc[topic] = (acc[topic] || 0) + 1
      return acc
    },
    {} as Record<string, number>,
  )

  const popularTopics = Object.entries(topicCounts)
    .map(([topic, count]) => ({ topic, count }))
    .sort((a, b) => b.count - a.count)

  // Meeting locations
  const locationCounts = meetingData.reduce(
    (acc, meeting) => {
      acc[meeting.location] = (acc[meeting.location] || 0) + 1
      return acc
    },
    {} as Record<string, number>,
  )

  const locationData = Object.entries(locationCounts).map(([location, count]) => ({ location, count }))

  // Monthly meeting frequency
  const monthlyData = meetingData.reduce(
    (acc, meeting) => {
      const month = new Date(meeting.date).toLocaleDateString("en-US", { year: "numeric", month: "short" })
      acc[month] = (acc[month] || 0) + 1
      return acc
    },
    {} as Record<string, number>,
  )

  const monthlyFrequency = Object.entries(monthlyData)
    .map(([month, count]) => ({ month, meetings: count }))
    .sort((a, b) => new Date(a.month).getTime() - new Date(b.month).getTime())

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Meetings</CardTitle>
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalMeetings}</div>
            <p className="text-xs text-muted-foreground">Recorded meetings</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Attendance</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalAttendees}</div>
            <p className="text-xs text-muted-foreground">People across all meetings</p>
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

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Unique Topics</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Object.keys(topicCounts).length}</div>
            <p className="text-xs text-muted-foreground">Different discussion topics</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Attendance Trends */}
        <Card>
          <CardHeader>
            <CardTitle>Attendance Trends</CardTitle>
            <CardDescription>Meeting attendance over time</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                attendees: {
                  label: "Attendees",
                  color: "hsl(var(--chart-1))",
                },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={attendanceTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Line
                    type="monotone"
                    dataKey="attendees"
                    stroke="var(--color-attendees)"
                    strokeWidth={2}
                    dot={{ fill: "var(--color-attendees)" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Popular Topics */}
        <Card>
          <CardHeader>
            <CardTitle>Popular Topics</CardTitle>
            <CardDescription>Most discussed topics in meetings</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                count: {
                  label: "Meetings",
                  color: "hsl(var(--chart-2))",
                },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={popularTopics} layout="horizontal">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="topic" type="category" width={100} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="count" fill="var(--color-count)" />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Meeting Locations */}
        <Card>
          <CardHeader>
            <CardTitle>Meeting Locations</CardTitle>
            <CardDescription>Distribution of meeting venues</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                count: {
                  label: "Meetings",
                  color: "hsl(var(--chart-3))",
                },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={locationData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ location, count }) => `${location}: ${count}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {locationData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} />
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Monthly Frequency */}
        <Card>
          <CardHeader>
            <CardTitle>Meeting Frequency</CardTitle>
            <CardDescription>Number of meetings per month</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                meetings: {
                  label: "Meetings",
                  color: "hsl(var(--chart-4))",
                },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyFrequency}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="meetings" fill="var(--color-meetings)" />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Meetings */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Meetings</CardTitle>
          <CardDescription>Latest recorded meeting information</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {meetingData
              .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
              .slice(0, 5)
              .map((meeting) => (
                <div key={meeting.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{meeting.location}</Badge>
                      <span className="text-sm text-muted-foreground">
                        {new Date(meeting.date).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="font-medium">{meeting.topic}</p>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      <span className="font-semibold">{meeting.attendees}</span>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
