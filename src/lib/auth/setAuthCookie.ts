import { cookies } from "next/headers"
import { getDb } from "@/lib/db/mongo"
import { ObjectId } from "mongodb"
import { AUTH_COOKIE_NAME } from "@/lib/auth/constants"

export async function setAuthCookie(userId: string) {
  const db = await getDb()

  if (!ObjectId.isValid(userId)) {
    throw new Error("Invalid userId")
  }

  const user = await db.collection("users").findOne({
    _id: new ObjectId(userId),
  })

  if (!user) {
    throw new Error("User not found")
  }

  // 🔑 THIS is what your guards expect
  const session = {
    userId: user._id.toString(),
    sessionVersion: user.sessionVersion,
  }

  const cookieStore = await cookies()

  cookieStore.set(AUTH_COOKIE_NAME, JSON.stringify(session), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  })
}
