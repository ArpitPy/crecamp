import { ObjectId } from "mongodb"
import { getDb } from "@/lib/db/mongo"
import { requireAuth } from "./requireAuth"
import { ApiError } from "@/lib/errors/apiError"

export async function getCurrentUser() {
  const { userId, sessionVersion } = await requireAuth()

  if (!ObjectId.isValid(userId)) {
    throw new ApiError("Invalid session", 401)
  }

  const db = await getDb()
  const user = await db.collection("users").findOne({
    _id: new ObjectId(userId),
    status: "ACTIVE",
  })

  if (!user) {
    throw new ApiError("Unauthorized", 401)
  }

  // 🔒 Session invalidation check
  if (user.sessionVersion !== sessionVersion) {
    throw new ApiError("Session expired", 401)
  }

  return user
}
