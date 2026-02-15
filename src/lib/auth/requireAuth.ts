import { cookies } from "next/headers"
import { ApiError } from "@/lib/errors/apiError"
import { AUTH_COOKIE_NAME } from "./constants"

export async function requireAuth(): Promise<{
  userId: string
  sessionVersion: number
}> {
  const cookieStore = await cookies()
  const raw = cookieStore.get(AUTH_COOKIE_NAME)?.value

  if (!raw) {
    throw new ApiError("Unauthorized", 401)
  }

  let session: { userId: string; sessionVersion: number }

  try {
    session = JSON.parse(raw)
  } catch {
    throw new ApiError("Invalid session", 401)
  }

  if (!session.userId || typeof session.sessionVersion !== "number") {
    throw new ApiError("Invalid session", 401)
  }

  return session
}
