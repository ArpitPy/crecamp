import { NextResponse } from "next/server"

/**
 * Basic health check endpoint.
 * Used for uptime monitoring and smoke tests.
 */
export async function GET() {
  return NextResponse.json({
    status: "ok",
    timestamp: new Date().toISOString(),
  })
}
