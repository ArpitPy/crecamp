import { NextResponse } from "next/server"
import { requireRole } from "@/lib/auth/requireRole"
import { getDb } from "@/lib/db/mongo"
import { handleApiError } from "@/lib/errors/errorHandler"

export async function GET() {
  try {
    await requireRole("ADMIN")

    const db = await getDb()
    const invites = await db
      .collection("invite_links")
      .find({})
      .sort({ createdAt: -1 })
      .toArray()

    return NextResponse.json({ invites })
  } catch (err) {
    return handleApiError(err)
  }
}
