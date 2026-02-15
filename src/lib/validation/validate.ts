import { ApiError } from "@/lib/errors/apiError"

export function validate<T>(schema: any, data: T): T {
  const parsed = schema.safeParse(data)
  if (!parsed.success) {
    throw new ApiError("Invalid request payload", 400)
  }
  return parsed.data
}
