import { NextResponse } from "next/server"
import { requireRole } from "@/lib/auth/requireRole"
import { getDb } from "@/lib/db/mongo"
import { handleApiError } from "@/lib/errors/errorHandler"

export async function GET() {
  try {
    await requireRole("ADMIN")
    const db = await getDb()

    const wallets = await db
      .collection("wallets")
      .find({})
      .sort({ updatedAt: -1 })
      .toArray()

    return NextResponse.json({ wallets })
  } catch (err) {
    return handleApiError(err)
  }
}
