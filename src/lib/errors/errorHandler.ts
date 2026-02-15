import { NextResponse } from "next/server"
import { ApiError } from "./apiError"

/**
 * Converts thrown errors into safe API responses.
 * Internal errors are never leaked.
 */
export function handleApiError(error: unknown) {
  if (error instanceof ApiError) {
    return NextResponse.json(
      { error: error.message },
      { status: error.statusCode }
    )
  }

  console.error("❌ Unhandled API error:", error)

  return NextResponse.json(
    { error: "Internal server error" },
    { status: 500 }
  )
}
