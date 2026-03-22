"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { ChevronLeft, ChevronRight, Check, Upload } from "lucide-react"
import type { User, Group, Report } from "../page"

interface ReportFormProps {
  user: User
  groups: Group[]
  onReportSubmit: () => void
}

const STEPS = [
  { id: 1, title: "Group, Date & Activity", description: "Select group, fellowship date, and activity type" },
  { id: 2, title: "Scripture & Topic", description: "Add scripture and discussion topic" },
  { id: 3, title: "Attendance", description: "Record attendance information" },
  { id: 4, title: "Planning & Challenges", description: "Future plans and challenges" },
  { id: 5, title: "Review & Submit", description: "Review and submit report" },
]

export default function ReportForm({ user, groups, onReportSubmit }: ReportFormProps) {
  const [currentStep, setCurrentStep] = useState(1)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [formData, setFormData] = useState({
    groupId: "",
    fellowshipDate: "",
    activityType: "",
    faithBuildingActivity: "",
    communityBuildingActivity: "",
    scripture: "",
    topic: "",
    regularAttendeesNames: "",
    totalRegularAttendees: 0,
    newAttendees: "",
    totalNewAttendees: 0,
    planForNextMeeting: "",
    challengesEncountered: "",
    photoUrl: "",
  })

  const updateFormData = (field: string, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const nextStep = () => {
    if (currentStep < STEPS.length) {
      setCurrentStep(currentStep + 1)
    }
  }

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    } 
  }

  const handleSubmit = () => {
    const newReport: Report = {
      id: `report-${Date.now()}`,
      groupId: formData.groupId,
      leaderId: user.id,
      fellowshipDate: formData.fellowshipDate,
      activityType: formData.activityType,
      faithBuildingActivity: formData.faithBuildingActivity,
      communityBuildingActivity: formData.communityBuildingActivity,
      scripture: formData.scripture,
      topic: formData.topic,
      regularAttendeesNames: formData.regularAttendeesNames.split("\n").filter((name) => name.trim()),
      totalRegularAttendees: formData.totalRegularAttendees,
      newAttendees: formData.newAttendees.split("\n").filter((name) => name.trim()),
      totalNewAttendees: formData.totalNewAttendees,
      planForNextMeeting: formData.planForNextMeeting,
      challengesEncountered: formData.challengesEncountered,
      photoUrl: formData.photoUrl,
      createdAt: new Date().toISOString(),
    }

    const allReports = JSON.parse(localStorage.getItem("reports") || "[]")
    const updatedReports = [...allReports, newReport]
    localStorage.setItem("reports", JSON.stringify(updatedReports))

    setIsSubmitted(true)
    onReportSubmit()
  }

  const resetForm = () => {
    setFormData({
      groupId: "",
      fellowshipDate: "",
      activityType: "",
      faithBuildingActivity: "",
      communityBuildingActivity: "",
      scripture: "",
      topic: "",
      regularAttendeesNames: "",
      totalRegularAttendees: 0,
      newAttendees: "",
      totalNewAttendees: 0,
      planForNextMeeting: "",
      challengesEncountered: "",
      photoUrl: "",
    })
    setCurrentStep(1)
    setIsSubmitted(false)
  }

  const isStepValid = () => {
    switch (currentStep) {
      case 1:
        return formData.groupId && formData.fellowshipDate && formData.activityType
      case 2:
        return formData.scripture && formData.topic
      case 3:
        return formData.totalRegularAttendees >= 0 && formData.totalNewAttendees >= 0
      case 4:
        return formData.planForNextMeeting
      default:
        return true
    }
  }

  if (groups.length === 0) {
    return (
      <Card>
        <CardContent className="text-center py-8">
          <h3 className="text-lg font-medium text-gray-900 mb-2">No groups available</h3>
          <p className="text-gray-600 mb-4">You need to create a group before submitting reports</p>
        </CardContent>
      </Card>
    )
  }

  if (isSubmitted) {
    return (
      <Card>
        <CardContent className="text-center py-8">
          <Check className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-green-700 mb-2">Report Submitted Successfully!</h3>
          <p className="text-gray-600 mb-6">Your fellowship report has been saved to the system.</p>
          <Button onClick={resetForm}>Submit Another Report</Button>
        </CardContent>
      </Card>
    )
  }

  const progress = (currentStep / STEPS.length) * 100
  const selectedGroup = groups.find((g) => g.id === formData.groupId)

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">
            Step {currentStep} of {STEPS.length}
          </h2>
          <Badge variant="outline">{Math.round(progress)}% Complete</Badge>
        </div>
        <Progress value={progress} className="mb-2" />
        <p className="text-sm text-gray-600">{STEPS[currentStep - 1].description}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{STEPS[currentStep - 1].title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {currentStep === 1 && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="group">Select Group</Label>
                <Select value={formData.groupId} onValueChange={(value) => updateFormData("groupId", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a group" />
                  </SelectTrigger>
                  <SelectContent>
                    {groups.map((group) => (
                      <SelectItem key={group.id} value={group.id}>
                        {group.name} ({group.type})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="fellowshipDate">Fellowship Date</Label>
                <Input
                  id="fellowshipDate"
                  type="date"
                  value={formData.fellowshipDate}
                  onChange={(e) => updateFormData("fellowshipDate", e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="activityType">Activity Type</Label>
                <Select value={formData.activityType} onValueChange={(value) => updateFormData("activityType", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select activity type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Faith Building">Faith Building</SelectItem>
                    <SelectItem value="Community Building">Community Building</SelectItem>
                    <SelectItem value="Ministry Development">Ministry Development</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

    

          {currentStep === 2 && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="scripture">Scripture Reference</Label>
                <Input
                  id="scripture"
                  placeholder="e.g., John 3:16, Romans 8:28"
                  value={formData.scripture}
                  onChange={(e) => updateFormData("scripture", e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="topic">Discussion Topic</Label>
                <Textarea
                  id="topic"
                  placeholder="Describe the main topic of discussion..."
                  value={formData.topic}
                  onChange={(e) => updateFormData("topic", e.target.value)}
                  rows={3}
                />
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="totalRegularAttendees">Total Regular Attendees</Label>
                  <Input
                    id="totalRegularAttendees"
                    type="number"
                    min="0"
                    value={formData.totalRegularAttendees || ""}
                    onChange={(e) => updateFormData("totalRegularAttendees", Number.parseInt(e.target.value) || 0)}
                  />
                </div>
                <div>
                  <Label htmlFor="totalNewAttendees">Total New Attendees</Label>
                  <Input
                    id="totalNewAttendees"
                    type="number"
                    min="0"
                    value={formData.totalNewAttendees || ""}
                    onChange={(e) => updateFormData("totalNewAttendees", Number.parseInt(e.target.value) || 0)}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="regularAttendeesNames">Regular Attendees Names (one per line)</Label>
                <Textarea
                  id="regularAttendeesNames"
                  placeholder="John Doe&#10;Jane Smith&#10;Bob Johnson"
                  value={formData.regularAttendeesNames}
                  onChange={(e) => updateFormData("regularAttendeesNames", e.target.value)}
                  rows={4}
                />
              </div>
              <div>
                <Label htmlFor="newAttendees">New Attendees Names (one per line)</Label>
                <Textarea
                  id="newAttendees"
                  placeholder="Mary Wilson&#10;Tom Brown"
                  value={formData.newAttendees}
                  onChange={(e) => updateFormData("newAttendees", e.target.value)}
                  rows={3}
                />
              </div>
            </div>
          )}

          {currentStep === 4 && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="planForNextMeeting">Plan for Next Meeting</Label>
                <Textarea
                  id="planForNextMeeting"
                  placeholder="Describe plans for the next meeting..."
                  value={formData.planForNextMeeting}
                  onChange={(e) => updateFormData("planForNextMeeting", e.target.value)}
                  rows={3}
                />
              </div>
              <div>
                <Label htmlFor="challengesEncountered">Challenges Encountered (Optional)</Label>
                <Textarea
                  id="challengesEncountered"
                  placeholder="Describe any challenges faced during the meeting..."
                  value={formData.challengesEncountered}
                  onChange={(e) => updateFormData("challengesEncountered", e.target.value)}
                  rows={3}
                />
              </div>
              <div>
                <Label htmlFor="photoUrl">Fellowship Photo (Optional)</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="photoUrl"
                    placeholder="Photo URL or upload link"
                    value={formData.photoUrl}
                    onChange={(e) => updateFormData("photoUrl", e.target.value)}
                  />
                  <Button type="button" variant="outline" size="sm">
                    <Upload className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          )}

          {currentStep === 5 && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold">Review Your Report</h3>
              <div className="grid gap-4">
                <div className="flex justify-between py-2 border-b">
                  <span className="font-medium">Group:</span>
                  <span>{selectedGroup?.name}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="font-medium">Date:</span>
                  <span>{new Date(formData.fellowshipDate).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="font-medium">Activity Type:</span>
                  <span>{formData.activityType}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="font-medium">Scripture:</span>
                  <span>{formData.scripture}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="font-medium">Regular Attendees:</span>
                  <span>{formData.totalRegularAttendees}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="font-medium">New Attendees:</span>
                  <span>{formData.totalNewAttendees}</span>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-between pt-6">
            <Button variant="outline" onClick={prevStep} disabled={currentStep === 1}>
              <ChevronLeft className="h-4 w-4 mr-2" />
              Previous
            </Button>

            {currentStep === STEPS.length ? (
              <Button onClick={handleSubmit}>
                Submit Report
                <Check className="h-4 w-4 ml-2" />
              </Button>
            ) : (
              <Button onClick={nextStep} disabled={!isStepValid()}>
                Next
                <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
