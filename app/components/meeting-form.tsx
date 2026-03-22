"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { ChevronLeft, ChevronRight, Check } from "lucide-react"
import { Badge } from "@/components/ui/badge"

interface MeetingData {
  location: string
  attendees: number
  topic: string
  date: string
  notes?: string
}

const STEPS = [
  { id: 1, title: "Meeting Location", description: "Where did your group meet?" },
  { id: 2, title: "Attendance", description: "How many people attended?" },
  { id: 3, title: "Discussion Topic", description: "What was the main topic?" },
  { id: 4, title: "Meeting Date", description: "When did the meeting occur?" },
  { id: 5, title: "Review & Submit", description: "Confirm your information" },
]

export default function MeetingForm() {
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState<MeetingData>({
    location: "",
    attendees: 0,
    topic: "",
    date: "",
    notes: "",
  })
  const [isSubmitted, setIsSubmitted] = useState(false)

  const updateFormData = (field: keyof MeetingData, value: string | number) => {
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
    // Save to localStorage (in a real app, this would be sent to a server)
    const existingData = JSON.parse(localStorage.getItem("meetingData") || "[]")
    const newData = [...existingData, { ...formData, id: Date.now() }]
    localStorage.setItem("meetingData", JSON.stringify(newData))
    setIsSubmitted(true)
  }

  const resetForm = () => {
    setFormData({
      location: "",
      attendees: 0,
      topic: "",
      date: "",
      notes: "",
    })
    setCurrentStep(1)
    setIsSubmitted(false)
  }

  const isStepValid = () => {
    switch (currentStep) {
      case 1:
        return formData.location.trim() !== ""
      case 2:
        return formData.attendees > 0
      case 3:
        return formData.topic.trim() !== ""
      case 4:
        return formData.date !== ""
      default:
        return true
    }
  }

  if (isSubmitted) {
    return (
      <div className="text-center py-8">
        <div className="mb-4">
          <Check className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-green-700 mb-2">Meeting Recorded Successfully!</h3>
          <p className="text-gray-600 mb-6">Your meeting information has been saved to the system.</p>
        </div>
        <Button onClick={resetForm} className="mr-4">
          Record Another Meeting
        </Button>
      </div>
    )
  }

  const progress = (currentStep / STEPS.length) * 100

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
              <Label htmlFor="location">Meeting Location</Label>
              <Input
                id="location"
                placeholder="e.g., Church Fellowship Hall, John's House, Community Center"
                value={formData.location}
                onChange={(e) => updateFormData("location", e.target.value)}
              />
              <p className="text-sm text-gray-500">Enter the specific location where your group meeting took place.</p>
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-4">
              <Label htmlFor="attendees">Number of Attendees</Label>
              <Input
                id="attendees"
                type="number"
                min="1"
                placeholder="Enter number of people who attended"
                value={formData.attendees || ""}
                onChange={(e) => updateFormData("attendees", Number.parseInt(e.target.value) || 0)}
              />
              <p className="text-sm text-gray-500">Count all participants including leaders and regular members.</p>
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-4">
              <Label htmlFor="topic">Discussion Topic</Label>
              <Textarea
                id="topic"
                placeholder="e.g., Prayer and Fellowship, Bible Study - John 3:16, Community Service Planning"
                value={formData.topic}
                onChange={(e) => updateFormData("topic", e.target.value)}
                rows={3}
              />
              <p className="text-sm text-gray-500">Describe the main topic or theme of your group discussion.</p>
            </div>
          )}

          {currentStep === 4 && (
            <div className="space-y-4">
              <Label htmlFor="date">Meeting Date</Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => updateFormData("date", e.target.value)}
              />
              <div className="space-y-2">
                <Label htmlFor="notes">Additional Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  placeholder="Any additional observations or notes about the meeting..."
                  value={formData.notes}
                  onChange={(e) => updateFormData("notes", e.target.value)}
                  rows={3}
                />
              </div>
            </div>
          )}

          {currentStep === 5 && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold">Review Your Information</h3>
              <div className="grid gap-4">
                <div className="flex justify-between py-2 border-b">
                  <span className="font-medium">Location:</span>
                  <span>{formData.location}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="font-medium">Attendees:</span>
                  <span>{formData.attendees} people</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="font-medium">Topic:</span>
                  <span className="text-right max-w-xs">{formData.topic}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="font-medium">Date:</span>
                  <span>{new Date(formData.date).toLocaleDateString()}</span>
                </div>
                {formData.notes && (
                  <div className="flex justify-between py-2 border-b">
                    <span className="font-medium">Notes:</span>
                    <span className="text-right max-w-xs">{formData.notes}</span>
                  </div>
                )}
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
                Submit Meeting Data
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
