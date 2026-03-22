"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { FileText, BarChart3 } from "lucide-react"
import type { User, Group, Report } from "../page"
import ReportForm from "./report-form"
import LeaderAnalytics from "./leader-analytics"

interface ReportsAndAnalyticsProps {
  user: User
  groups: Group[]
  reports: Report[]
  onReportSubmit: () => void
}

export default function ReportsAndAnalytics({ user, groups, reports, onReportSubmit }: ReportsAndAnalyticsProps) {
  const [activeSubTab, setActiveSubTab] = useState("submit")

  return (
    <div className="space-y-6">
      <Tabs value={activeSubTab} onValueChange={setActiveSubTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 mb-6">
          <TabsTrigger value="submit" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Submit Report
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Analytics
          </TabsTrigger>
        </TabsList>

        <TabsContent value="submit">
          <ReportForm user={user} groups={groups} onReportSubmit={onReportSubmit} />
        </TabsContent>

        <TabsContent value="analytics">
          <LeaderAnalytics reports={reports} groups={groups} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
