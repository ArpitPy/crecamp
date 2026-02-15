import { NextResponse } from "next/server"
import { requireRole } from "@/lib/auth/requireRole"
import { getDb } from "@/lib/db/mongo"
import { handleApiError } from "@/lib/errors/errorHandler"

export async function GET() {
  try {
    const creator = await requireRole("CREATOR")

    const db = await getDb()

    // Only ACTIVE campaigns are visible to creators
    const campaigns = await db
      .collection("campaigns")
      .find({ status: "ACTIVE" })
      .project({
        title: 1,
        description: 1,
        type: 1,
        requirements: 1,
        createdAt: 1,
      })
      .sort({ createdAt: -1 })
      .toArray()

    return NextResponse.json({ campaigns })
  } catch (err) {
    return handleApiError(err)
  }
}
