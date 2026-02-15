import { ObjectId } from "mongodb"
import { cookies } from "next/headers"
import { getDb } from "@/lib/db/mongo"
import { AUTH_COOKIE_NAME } from "@/lib/auth/constants"

export async function getCurrentUserIfExists() {
  const cookieStore = await cookies()
  const raw = cookieStore.get(AUTH_COOKIE_NAME)?.value
  if (!raw) return null

  let session
  try {
    session = JSON.parse(raw)
  } catch {
    return null
  }

  const { userId, sessionVersion } = session

  if (!ObjectId.isValid(userId)) return null

  const db = await getDb()
  const user = await db.collection("users").findOne({
    _id: new ObjectId(userId),
    status: "ACTIVE",
  })

  if (!user) return null
  if (user.sessionVersion !== sessionVersion) return null

  return user
}
