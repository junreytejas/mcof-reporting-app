"use client"

import { useState, useEffect } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Search, ExternalLink, FileText, Video, ImageIcon, Download } from "lucide-react"

interface Resource {
  id: string
  name: string
  description: string
  uploadedDate: string
  resourceLink: string
  type: "document" | "video" | "image" | "other"
  category: string
}

export default function ResourcesLibrary() {
  const [resources, setResources] = useState<Resource[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [filteredResources, setFilteredResources] = useState<Resource[]>([])

  useEffect(() => {
    // Load resources from localStorage or create sample data
    const storedResources = JSON.parse(localStorage.getItem("resources") || "[]")

    if (storedResources.length === 0) {
      // Add sample resources
      const sampleResources: Resource[] = [
        {
          id: "1",
          name: "Small Group Leader Training Manual",
          description:
            "Comprehensive guide for new small group leaders covering facilitation techniques, conflict resolution, and spiritual guidance.",
          uploadedDate: "2024-01-15",
          resourceLink: "https://drive.google.com/file/d/sample1",
          type: "document",
          category: "Training",
        },
        {
          id: "2",
          name: "Worship Songs Collection 2024",
          description: "Latest collection of worship songs with chord charts and lyrics for group worship sessions.",
          uploadedDate: "2024-01-20",
          resourceLink: "https://drive.google.com/folder/d/sample2",
          type: "document",
          category: "Worship",
        },
        {
          id: "3",
          name: "Community Building Activities Video",
          description:
            "Video tutorial showing effective icebreakers and community building exercises for small groups.",
          uploadedDate: "2024-01-25",
          resourceLink: "https://youtube.com/watch?v=sample3",
          type: "video",
          category: "Activities",
        },
        {
          id: "4",
          name: "Bible Study Discussion Questions",
          description: "Ready-to-use discussion questions for popular Bible study topics and books.",
          uploadedDate: "2024-02-01",
          resourceLink: "https://docs.google.com/document/d/sample4",
          type: "document",
          category: "Bible Study",
        },
        {
          id: "5",
          name: "Prayer Request Template",
          description: "Structured template for collecting and organizing prayer requests within your group.",
          uploadedDate: "2024-02-05",
          resourceLink: "https://drive.google.com/file/d/sample5",
          type: "document",
          category: "Prayer",
        },
        {
          id: "6",
          name: "Youth Ministry Event Planning Guide",
          description: "Step-by-step guide for planning engaging youth events and activities.",
          uploadedDate: "2024-02-10",
          resourceLink: "https://drive.google.com/file/d/sample6",
          type: "document",
          category: "Youth",
        },
        {
          id: "7",
          name: "Discipleship Pathway Infographic",
          description: "Visual guide showing the discipleship journey and key milestones for group members.",
          uploadedDate: "2024-02-15",
          resourceLink: "https://drive.google.com/file/d/sample7",
          type: "image",
          category: "Discipleship",
        },
        {
          id: "8",
          name: "Conflict Resolution Workshop",
          description: "Video workshop on handling conflicts and difficult conversations in small group settings.",
          uploadedDate: "2024-02-20",
          resourceLink: "https://vimeo.com/sample8",
          type: "video",
          category: "Leadership",
        },
      ]

      setResources(sampleResources)
      setFilteredResources(sampleResources)
      localStorage.setItem("resources", JSON.stringify(sampleResources))
    } else {
      setResources(storedResources)
      setFilteredResources(storedResources)
    }
  }, [])

  useEffect(() => {
    // Filter resources based on search query
    const filtered = resources.filter(
      (resource) =>
        resource.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        resource.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        resource.category.toLowerCase().includes(searchQuery.toLowerCase()),
    )
    setFilteredResources(filtered)
  }, [searchQuery, resources])

  const getResourceIcon = (type: Resource["type"]) => {
    switch (type) {
      case "document":
        return <FileText className="h-5 w-5 text-blue-600" />
      case "video":
        return <Video className="h-5 w-5 text-red-600" />
      case "image":
        return <ImageIcon className="h-5 w-5 text-green-600" />
      default:
        return <Download className="h-5 w-5 text-gray-600" />
    }
  }

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      Training: "bg-blue-100 text-blue-800",
      Worship: "bg-purple-100 text-purple-800",
      Activities: "bg-green-100 text-green-800",
      "Bible Study": "bg-yellow-100 text-yellow-800",
      Prayer: "bg-pink-100 text-pink-800",
      Youth: "bg-orange-100 text-orange-800",
      Discipleship: "bg-indigo-100 text-indigo-800",
      Leadership: "bg-red-100 text-red-800",
    }
    return colors[category] || "bg-gray-100 text-gray-800"
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Resources Library</h2>
          <p className="text-gray-600">Access training materials, guides, and helpful resources</p>
        </div>
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search resources..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {filteredResources.length === 0 ? (
        <Card>
          <CardContent className="text-center py-8">
            <Search className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No resources found</h3>
            <p className="text-gray-600">Try adjusting your search terms</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredResources.map((resource) => (
            <Card key={resource.id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    {getResourceIcon(resource.type)}
                    <CardTitle className="text-lg line-clamp-2">{resource.name}</CardTitle>
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <Badge className={getCategoryColor(resource.category)} variant="secondary">
                    {resource.category}
                  </Badge>
                  <span className="text-xs text-gray-500">{new Date(resource.uploadedDate).toLocaleDateString()}</span>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <CardDescription className="text-sm text-gray-600 mb-4 line-clamp-3">
                  {resource.description}
                </CardDescription>
                <Button
                  onClick={() => window.open(resource.resourceLink, "_blank")}
                  className="w-full"
                  variant="outline"
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Access Resource
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <div className="text-center text-sm text-gray-500 mt-8">
        Showing {filteredResources.length} of {resources.length} resources
      </div>
    </div>
  )
}
