import { adminDb } from "./firebase-admin"
import type { User, Group, Report } from "../app/page"

// Collections
const USERS_COLLECTION = "users"
const GROUPS_COLLECTION = "groups"
const REPORTS_COLLECTION = "reports"
const RESOURCES_COLLECTION = "resources"

// User Service (Server-side only)
export const userService = {
  async getAll(): Promise<User[]> {
    try {
      const snapshot = await adminDb.collection(USERS_COLLECTION).get()
      return snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as User[]
    } catch (error) {
      console.error("Error getting all users:", error)
      throw new Error("Failed to fetch users")
    }
  },

  async getById(id: string): Promise<User | null> {
    try {
      const doc = await adminDb.collection(USERS_COLLECTION).doc(id).get()
      return doc.exists ? ({ id: doc.id, ...doc.data() } as User) : null
    } catch (error) {
      console.error("Error getting user by ID:", error)
      return null
    }
  },

  async getByEmail(email: string): Promise<User | null> {
    try {
      const snapshot = await adminDb.collection(USERS_COLLECTION).where("email", "==", email).get()
      return snapshot.empty ? null : ({ id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as User)
    } catch (error) {
      console.error("Error getting user by email:", error)
      return null
    }
  },

  async create(userData: Omit<User, "id"> & { id?: string }): Promise<string> {
    try {
      if (userData.id) {
        // Use specific ID (for setup script)
        await adminDb
          .collection(USERS_COLLECTION)
          .doc(userData.id)
          .set({
            ...userData,
            createdAt: userData.createdAt || new Date().toISOString(),
          })
        return userData.id
      } else {
        // Auto-generate ID
        const docRef = await adminDb.collection(USERS_COLLECTION).add({
          ...userData,
          createdAt: new Date().toISOString(),
        })
        return docRef.id
      }
    } catch (error) {
      console.error("Error creating user:", error)
      throw new Error("Failed to create user")
    }
  },

  async update(id: string, userData: Partial<User>): Promise<void> {
    try {
      await adminDb.collection(USERS_COLLECTION).doc(id).update(userData)
    } catch (error) {
      console.error("Error updating user:", error)
      throw new Error("Failed to update user")
    }
  },

  async delete(id: string): Promise<void> {
    try {
      await adminDb.collection(USERS_COLLECTION).doc(id).delete()
    } catch (error) {
      console.error("Error deleting user:", error)
      throw new Error("Failed to delete user")
    }
  },

  async getLeaders(): Promise<User[]> {
    try {
      const snapshot = await adminDb.collection(USERS_COLLECTION).where("role", "==", "leader").get()
      return snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as User[]
    } catch (error) {
      console.error("Error getting leaders:", error)
      return []
    }
  },
}

// Group Service (Server-side only)
export const groupService = {
  async getAll(): Promise<Group[]> {
    try {
      const snapshot = await adminDb.collection(GROUPS_COLLECTION).get()
      return snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Group[]
    } catch (error) {
      console.error("Error getting all groups:", error)
      return []
    }
  },

  async getById(id: string): Promise<Group | null> {
    try {
      const doc = await adminDb.collection(GROUPS_COLLECTION).doc(id).get()
      return doc.exists ? ({ id: doc.id, ...doc.data() } as Group) : null
    } catch (error) {
      console.error("Error getting group by ID:", error)
      return null
    }
  },

  async getByLeaderId(leaderId: string): Promise<Group[]> {
    try {
      const snapshot = await adminDb.collection(GROUPS_COLLECTION).where("leaderId", "==", leaderId).get()
      return snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Group[]
    } catch (error) {
      console.error("Error getting groups by leader ID:", error)
      return []
    }
  },

  async create(groupData: Omit<Group, "id">): Promise<string> {
    try {
      const docRef = await adminDb.collection(GROUPS_COLLECTION).add({
        ...groupData,
        createdAt: new Date().toISOString(),
      })
      return docRef.id
    } catch (error) {
      console.error("Error creating group:", error)
      throw new Error("Failed to create group")
    }
  },

  async update(id: string, groupData: Partial<Group>): Promise<void> {
    try {
      await adminDb.collection(GROUPS_COLLECTION).doc(id).update(groupData)
    } catch (error) {
      console.error("Error updating group:", error)
      throw new Error("Failed to update group")
    }
  },

  async delete(id: string): Promise<void> {
    try {
      await adminDb.collection(GROUPS_COLLECTION).doc(id).delete()
    } catch (error) {
      console.error("Error deleting group:", error)
      throw new Error("Failed to delete group")
    }
  },
}

// Report Service (Server-side only)
export const reportService = {
  async getAll(): Promise<Report[]> {
    try {
      const snapshot = await adminDb.collection(REPORTS_COLLECTION).orderBy("fellowshipDate", "desc").get()
      return snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Report[]
    } catch (error) {
      console.error("Error getting all reports:", error)
      return []
    }
  },

  async getById(id: string): Promise<Report | null> {
    try {
      const doc = await adminDb.collection(REPORTS_COLLECTION).doc(id).get()
      return doc.exists ? ({ id: doc.id, ...doc.data() } as Report) : null
    } catch (error) {
      console.error("Error getting report by ID:", error)
      return null
    }
  },

  async getByLeaderId(leaderId: string): Promise<Report[]> {
    try {
      const snapshot = await adminDb
        .collection(REPORTS_COLLECTION)
        .where("leaderId", "==", leaderId)
        .orderBy("fellowshipDate", "desc")
        .get()
      return snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Report[]
    } catch (error) {
      console.error("Error getting reports by leader ID:", error)
      return []
    }
  },

  async getByGroupId(groupId: string): Promise<Report[]> {
    try {
      const snapshot = await adminDb
        .collection(REPORTS_COLLECTION)
        .where("groupId", "==", groupId)
        .orderBy("fellowshipDate", "desc")
        .get()
      return snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Report[]
    } catch (error) {
      console.error("Error getting reports by group ID:", error)
      return []
    }
  },

  async create(reportData: Omit<Report, "id">): Promise<string> {
    try {
      const docRef = await adminDb.collection(REPORTS_COLLECTION).add({
        ...reportData,
        createdAt: new Date().toISOString(),
      })
      return docRef.id
    } catch (error) {
      console.error("Error creating report:", error)
      throw new Error("Failed to create report")
    }
  },

  async update(id: string, reportData: Partial<Report>): Promise<void> {
    try {
      await adminDb.collection(REPORTS_COLLECTION).doc(id).update(reportData)
    } catch (error) {
      console.error("Error updating report:", error)
      throw new Error("Failed to update report")
    }
  },

  async delete(id: string): Promise<void> {
    try {
      await adminDb.collection(REPORTS_COLLECTION).doc(id).delete()
    } catch (error) {
      console.error("Error deleting report:", error)
      throw new Error("Failed to delete report")
    }
  },
}

// Resource Service
export interface Resource {
  id: string
  name: string
  description: string
  uploadedDate: string
  resourceLink: string
  type: "document" | "video" | "image" | "other"
  category: string
  uploadedBy?: string
}

export const resourceService = {
  async getAll(): Promise<Resource[]> {
    try {
      const snapshot = await adminDb.collection(RESOURCES_COLLECTION).orderBy("uploadedDate", "desc").get()
      return snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Resource[]
    } catch (error) {
      console.error("Error getting all resources:", error)
      return []
    }
  },

  async getById(id: string): Promise<Resource | null> {
    try {
      const doc = await adminDb.collection(RESOURCES_COLLECTION).doc(id).get()
      return doc.exists ? ({ id: doc.id, ...doc.data() } as Resource) : null
    } catch (error) {
      console.error("Error getting resource by ID:", error)
      return null
    }
  },

  async getByCategory(category: string): Promise<Resource[]> {
    try {
      const snapshot = await adminDb
        .collection(RESOURCES_COLLECTION)
        .where("category", "==", category)
        .orderBy("uploadedDate", "desc")
        .get()
      return snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Resource[]
    } catch (error) {
      console.error("Error getting resources by category:", error)
      return []
    }
  },

  async create(resourceData: Omit<Resource, "id">): Promise<string> {
    try {
      const docRef = await adminDb.collection(RESOURCES_COLLECTION).add({
        ...resourceData,
        uploadedDate: new Date().toISOString(),
      })
      return docRef.id
    } catch (error) {
      console.error("Error creating resource:", error)
      throw new Error("Failed to create resource")
    }
  },

  async update(id: string, resourceData: Partial<Resource>): Promise<void> {
    try {
      await adminDb.collection(RESOURCES_COLLECTION).doc(id).update(resourceData)
    } catch (error) {
      console.error("Error updating resource:", error)
      throw new Error("Failed to update resource")
    }
  },

  async delete(id: string): Promise<void> {
    try {
      await adminDb.collection(RESOURCES_COLLECTION).doc(id).delete()
    } catch (error) {
      console.error("Error deleting resource:", error)
      throw new Error("Failed to delete resource")
    }
  },
}
