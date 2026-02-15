import { redirect } from "next/navigation"
import { cookies } from "next/headers"
import { ObjectId } from "mongodb"
import { getDb } from "@/lib/db/mongo"
import { AUTH_COOKIE_NAME } from "@/lib/auth/constants"

export async function requireAdvertiserUI() {
  const cookieStore = await cookies()
  const raw = cookieStore.get(AUTH_COOKIE_NAME)?.value
  if (!raw) redirect("/login")

  let session
  try {
    session = JSON.parse(raw)
  } catch {
    redirect("/login")
  }

  const db = await getDb()
  const user = await db.collection("users").findOne({
    _id: new ObjectId(session.userId),
    status: "ACTIVE",
    role: "ADVERTISER",
  })

  if (!user) redirect("/login")

  if (user.sessionVersion !== session.sessionVersion) {
    redirect("/login")
  }

  return user
}
