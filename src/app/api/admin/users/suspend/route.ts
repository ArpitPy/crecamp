import { NextResponse } from "next/server"
import { ObjectId } from "mongodb"
import { requireRole } from "@/lib/auth/requireRole"
import { getDb } from "@/lib/db/mongo"
import { logAudit } from "@/lib/audit/auditLogger"
import { handleApiError } from "@/lib/errors/errorHandler"

export async function POST(req: Request) {
  try {
    const admin = await requireRole("ADMIN")

    const form = await req.formData()
    const userId = form.get("userId") as string

    if (!userId) {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 })
    }

    const db = await getDb()

    await db.collection("users").updateOne(
      { _id: new ObjectId(userId) },
      { $set: { status: "SUSPENDED" } }
    )

    await logAudit({
      actorId: admin._id.toString(),
      action: "SUSPEND_USER",
      entityType: "USER",
      entityId: userId,
    })

    return NextResponse.redirect(new URL("/admin/users", req.url))
  } catch (err) {
    return handleApiError(err)
  }
}
