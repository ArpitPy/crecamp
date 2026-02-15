import { ApiError } from "@/lib/errors/apiError"

export function requireVerified(user: any) {
  if (!user.emailVerified) {
    throw new ApiError("Email not verified", 403)
  }
}
