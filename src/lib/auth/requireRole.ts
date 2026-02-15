import { ApiError } from "@/lib/errors/apiError"
import { UserRole } from "./roles"
import { getCurrentUser } from "./getCurrentUser"

export async function requireRole(role: UserRole) {
  const user = await getCurrentUser()

  if (user.role !== role) {
    throw new ApiError("Forbidden", 403)
  }

  return user
}
