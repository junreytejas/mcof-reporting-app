import { authService } from "./firebase-auth"

// API client with authentication
class ApiClient {
  private baseUrl = "/api"

  private async getHeaders(): Promise<HeadersInit> {
    const token = await authService.getIdToken()
    return {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    }
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`
    const headers = await this.getHeaders()

    const response = await fetch(url, {
      ...options,
      headers: {
        ...headers,
        ...options.headers,
      },
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: "Network error" }))
      throw new Error(error.message || `HTTP ${response.status}`)
    }

    return response.json()
  }

  // User endpoints
  async getUsers() {
    return this.request("/users")
  }

  async getUser(id: string) {
    return this.request(`/users/${id}`)
  }

  async createUser(userData: any) {
    return this.request("/users", {
      method: "POST",
      body: JSON.stringify(userData),
    })
  }

  async updateUser(id: string, userData: any) {
    return this.request(`/users/${id}`, {
      method: "PUT",
      body: JSON.stringify(userData),
    })
  }

  async deleteUser(id: string) {
    return this.request(`/users/${id}`, {
      method: "DELETE",
    })
  }

  // Group endpoints
  async getGroups(leaderId?: string) {
    const params = leaderId ? `?leaderId=${leaderId}` : ""
    return this.request(`/groups${params}`)
  }

  async getGroup(id: string) {
    return this.request(`/groups/${id}`)
  }

  async createGroup(groupData: any) {
    return this.request("/groups", {
      method: "POST",
      body: JSON.stringify(groupData),
    })
  }

  async updateGroup(id: string, groupData: any) {
    return this.request(`/groups/${id}`, {
      method: "PUT",
      body: JSON.stringify(groupData),
    })
  }

  async deleteGroup(id: string) {
    return this.request(`/groups/${id}`, {
      method: "DELETE",
    })
  }

  // Report endpoints
  async getReports(leaderId?: string, groupId?: string) {
    const params = new URLSearchParams()
    if (leaderId) params.append("leaderId", leaderId)
    if (groupId) params.append("groupId", groupId)
    const queryString = params.toString()
    return this.request(`/reports${queryString ? `?${queryString}` : ""}`)
  }

  async getReport(id: string) {
    return this.request(`/reports/${id}`)
  }

  async createReport(reportData: any) {
    return this.request("/reports", {
      method: "POST",
      body: JSON.stringify(reportData),
    })
  }

  async updateReport(id: string, reportData: any) {
    return this.request(`/reports/${id}`, {
      method: "PUT",
      body: JSON.stringify(reportData),
    })
  }

  async deleteReport(id: string) {
    return this.request(`/reports/${id}`, {
      method: "DELETE",
    })
  }

  // Resource endpoints
  async getResources(category?: string) {
    const params = category ? `?category=${category}` : ""
    return this.request(`/resources${params}`)
  }

  async getResource(id: string) {
    return this.request(`/resources/${id}`)
  }

  async createResource(resourceData: any) {
    return this.request("/resources", {
      method: "POST",
      body: JSON.stringify(resourceData),
    })
  }

  async updateResource(id: string, resourceData: any) {
    return this.request(`/resources/${id}`, {
      method: "PUT",
      body: JSON.stringify(resourceData),
    })
  }

  async deleteResource(id: string) {
    return this.request(`/resources/${id}`, {
      method: "DELETE",
    })
  }
}

export const apiClient = new ApiClient()
