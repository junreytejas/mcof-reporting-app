"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus, Users } from "lucide-react"
import type { User, Group } from "../page"

interface GroupManagementProps {
  user: User
  onGroupsUpdate: () => void
}

const GROUP_TYPES = [
  "Discipleship Group",
  "Faith Group",
  "Vibes",
  "Iron Men",
  "Women's",
  "Couples",
  "Forevermore",
  "Youth",
  "Other",
]

export default function GroupManagement({ user, onGroupsUpdate }: GroupManagementProps) {
  const [groups, setGroups] = useState<Group[]>([])
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    type: "",
    apprenticeName: "",
    memberNames: "",
    totalMembers: 0,
    tags: "",
  })

  useEffect(() => {
    loadGroups()
  }, [])

  const loadGroups = () => {
    const storedGroups = JSON.parse(localStorage.getItem("groups") || "[]")
    const myGroups = storedGroups.filter((g: Group) => g.leaderId === user.id)
    setGroups(myGroups)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const newGroup: Group = {
      id: `group-${Date.now()}`,
      name: formData.name,
      type: formData.type as Group["type"],
      apprenticeName: formData.apprenticeName,
      memberNames: formData.memberNames.split("\n").filter((name) => name.trim()),
      totalMembers: formData.totalMembers,
      leaderId: user.id,
      createdAt: new Date().toISOString(),
      tags: formData.tags ? formData.tags.split(",").map((tag) => tag.trim()) : [],
    }

    const allGroups = JSON.parse(localStorage.getItem("groups") || "[]")
    const updatedGroups = [...allGroups, newGroup]
    localStorage.setItem("groups", JSON.stringify(updatedGroups))

    setGroups([...groups, newGroup])
    setFormData({
      name: "",
      type: "",
      apprenticeName: "",
      memberNames: "",
      totalMembers: 0,
      tags: "",
    })
    setShowForm(false)
    onGroupsUpdate()
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Group Management</h2>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4 mr-2" />
          Create New Group
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>Create New Group</CardTitle>
            <CardDescription>Fill in the details to create a new group</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Group Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="type">Group Type</Label>
                  <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select group type" />
                    </SelectTrigger>
                    <SelectContent>
                      {GROUP_TYPES.map((type) => (
                        <SelectItem key={type} value={type}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="apprentice">Apprentice Name</Label>
                  <Input
                    id="apprentice"
                    value={formData.apprenticeName}
                    onChange={(e) => setFormData({ ...formData, apprenticeName: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="totalMembers">Total Members</Label>
                  <Input
                    id="totalMembers"
                    type="number"
                    min="1"
                    value={formData.totalMembers || ""}
                    onChange={(e) => setFormData({ ...formData, totalMembers: Number.parseInt(e.target.value) || 0 })}
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="memberNames">Member Names (one per line)</Label>
                <Textarea
                  id="memberNames"
                  placeholder="John Doe&#10;Jane Smith&#10;Bob Johnson"
                  value={formData.memberNames}
                  onChange={(e) => setFormData({ ...formData, memberNames: e.target.value })}
                  rows={5}
                  required
                />
              </div>

              <div>
                <Label htmlFor="tags">Tags (comma-separated, optional)</Label>
                <Input
                  id="tags"
                  placeholder="youth, active, outreach"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                />
              </div>

              <div className="flex gap-2">
                <Button type="submit">Create Group</Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {groups.map((group) => (
          <Card key={group.id}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                {group.name}
              </CardTitle>
              <CardDescription>{group.type}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div>
                  <span className="font-medium">Apprentice:</span> {group.apprenticeName}
                </div>
                <div>
                  <span className="font-medium">Total Members:</span> {group.totalMembers}
                </div>
                <div>
                  <span className="font-medium">Created:</span> {new Date(group.createdAt).toLocaleDateString()}
                </div>
                {group.tags && group.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {group.tags.map((tag, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {groups.length === 0 && !showForm && (
        <Card>
          <CardContent className="text-center py-8">
            <Users className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No groups yet</h3>
            <p className="text-gray-600 mb-4">Create your first group to get started</p>
            <Button onClick={() => setShowForm(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create New Group
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
