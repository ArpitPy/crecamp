import { ApiError } from "@/lib/errors/apiError"

export function assertPositive(amount: number, message: string) {
  if (amount <= 0) {
    throw new ApiError(message, 400)
  }
}
