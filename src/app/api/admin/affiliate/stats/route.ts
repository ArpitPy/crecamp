import { NextResponse } from "next/server"
import { requireRole } from "@/lib/auth/requireRole"
import { getDb } from "@/lib/db/mongo"
import { handleApiError } from "@/lib/errors/errorHandler"

export async function GET() {
  try {
    await requireRole("ADMIN")

    const db = await getDb()

    const stats = await db
      .collection("affiliate_clicks")
      .aggregate([
        {
          $group: {
            _id: {
              campaignId: "$campaignId",
              creatorId: "$creatorId",
            },
            clicks: { $sum: 1 },
          },
        },
        {
          $sort: { clicks: -1 },
        },
      ])
      .toArray()

    return NextResponse.json({ stats })
  } catch (err) {
    return handleApiError(err)
  }
}
