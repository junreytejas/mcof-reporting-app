/**
 * Firebase Setup Script
 * Run this to create initial users and test the setup
 */

import { userService } from "@/lib/firebase-service"
import { adminAuth } from "@/lib/firebase-admin"
import type { User } from "../app/page"

async function setupFirebase() {
  try {
    console.log("🔥 Setting up Firebase...")

    // Check if we can connect to Firestore
    const users = await userService.getAll()
    console.log("✅ Firestore connection successful")
    console.log(`📊 Found ${users.length} existing users`)

    // Create default pastor account if it doesn't exist
    const pastorEmail = "pastor@church.com"
    const existingPastor = await userService.getByEmail(pastorEmail)

    if (!existingPastor) {
      console.log("👨‍💼 Creating default pastor account...")

      try {
        // Create Firebase Auth user
        const userRecord = await adminAuth.createUser({
          email: pastorEmail,
          password: "password",
          displayName: "Pastor John",
        })

        // Set custom claims
        await adminAuth.setCustomUserClaims(userRecord.uid, { role: "pastor" })

        // Create Firestore document
        const pastorData: Omit<User, "id"> = {
          name: "Pastor John",
          email: pastorEmail,
          role: "pastor",
          createdAt: new Date().toISOString(),
        }

        await userService.create({ ...pastorData, id: userRecord.uid })
        console.log("✅ Pastor account created successfully")
      } catch (error: any) {
        if (error.code === "auth/email-already-exists") {
          console.log("ℹ️ Pastor account already exists in Firebase Auth")
        } else {
          console.error("❌ Error creating pastor account:", error)
        }
      }
    } else {
      console.log("✅ Pastor account already exists")
    }

    // Create default leader account if it doesn't exist
    const leaderEmail = "leader@church.com"
    const existingLeader = await userService.getByEmail(leaderEmail)

    if (!existingLeader) {
      console.log("👥 Creating default leader account...")

      try {
        // Create Firebase Auth user
        const userRecord = await adminAuth.createUser({
          email: leaderEmail,
          password: "password",
          displayName: "Sarah Johnson",
        })

        // Set custom claims
        await adminAuth.setCustomUserClaims(userRecord.uid, { role: "leader" })

        // Create Firestore document
        const leaderData: Omit<User, "id"> = {
          name: "Sarah Johnson",
          email: leaderEmail,
          role: "leader",
          createdAt: new Date().toISOString(),
        }

        await userService.create({ ...leaderData, id: userRecord.uid })
        console.log("✅ Leader account created successfully")
      } catch (error: any) {
        if (error.code === "auth/email-already-exists") {
          console.log("ℹ️ Leader account already exists in Firebase Auth")
        } else {
          console.error("❌ Error creating leader account:", error)
        }
      }
    } else {
      console.log("✅ Leader account already exists")
    }

    console.log("\n🎉 Firebase setup completed!")
    console.log("\n📝 Demo Credentials:")
    console.log("Pastor: pastor@church.com / password")
    console.log("Leader: leader@church.com / password")
  } catch (error) {
    console.error("❌ Firebase setup failed:", error)
    console.log("\n🔧 Troubleshooting:")
    console.log("1. Check your Firebase configuration in .env.local")
    console.log("2. Ensure Firebase Authentication is enabled")
    console.log("3. Verify authorized domains are configured")
    console.log("4. Check Firestore security rules")
    console.log("5. Verify Firebase Admin SDK credentials")
  }
}

// Run setup if this file is executed directly
if (require.main === module) {
  setupFirebase()
}

export { setupFirebase }
