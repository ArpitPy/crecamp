import { ApiError } from "@/lib/errors/apiError"

type RateLimitConfig = {
  limit: number
  windowMs: number
}

type Entry = {
  count: number
  resetAt: number
}

const store = new Map<string, Entry>()

export function rateLimit(
  key: string,
  config: RateLimitConfig
) {
  const now = Date.now()
  const entry = store.get(key)

  if (!entry || entry.resetAt < now) {
    store.set(key, {
      count: 1,
      resetAt: now + config.windowMs,
    })
    return
  }

  if (entry.count >= config.limit) {
    throw new ApiError("Too many requests", 429)
  }

  entry.count++
}
