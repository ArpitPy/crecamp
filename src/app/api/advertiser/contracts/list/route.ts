import { NextResponse } from "next/server"
import { requireRole } from "@/lib/auth/requireRole"
import { getDb } from "@/lib/db/mongo"
import { handleApiError } from "@/lib/errors/errorHandler"

export async function GET() {
  try {
    const advertiser = await requireRole("ADVERTISER")
    const db = await getDb()

    const contracts = await db
      .collection("contracts")
      .find({ advertiserId: advertiser._id })
      .sort({ createdAt: -1 })
      .toArray()

    return NextResponse.json({ contracts })
  } catch (err) {
    return handleApiError(err)
  }
}
