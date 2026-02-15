import { NextResponse } from "next/server"
import { requireRole } from "@/lib/auth/requireRole"
import { getDb } from "@/lib/db/mongo"
import { handleApiError } from "@/lib/errors/errorHandler"

export async function GET() {
  try {
    const creator = await requireRole("CREATOR")
    const db = await getDb()

    const campaigns = await db
      .collection("campaigns")
      .find({ type: "AFFILIATE", status: "ACTIVE" })
      .project({
        title: 1,
      })
      .toArray()

    const withCreator = campaigns.map(c => ({
      ...c,
      creatorId: creator._id,
    }))

    return NextResponse.json({ campaigns: withCreator })
  } catch (err) {
    return handleApiError(err)
  }
}
