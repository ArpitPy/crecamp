import { NextResponse } from "next/server"
import { requireRole } from "@/lib/auth/requireRole"
import { getDb } from "@/lib/db/mongo"
import { handleApiError } from "@/lib/errors/errorHandler"

export async function GET() {
  try {
    await requireRole("ADMIN")
    const db = await getDb()

    const clicks = await db
      .collection("affiliate_clicks")
      .find({})
      .sort({ createdAt: -1 })
      .limit(500)
      .toArray()

    return NextResponse.json({ clicks })
  } catch (err) {
    return handleApiError(err)
  }
}
