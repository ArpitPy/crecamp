import { NextResponse } from "next/server"
import { requireRole } from "@/lib/auth/requireRole"
import { generateInviteToken } from "@/lib/auth/invite"
import { getDb } from "@/lib/db/mongo"
import { logAudit } from "@/lib/audit/auditLogger"
import { ApiError } from "@/lib/errors/apiError"
import { handleApiError } from "@/lib/errors/errorHandler"

export async function POST(req: Request) {
  try {
    const admin = await requireRole("ADMIN")

    const form = await req.formData()
    const role = form.get("role") as string
    const expiresInDays = Number(form.get("expiresInDays"))
    const maxUses = Number(form.get("maxUses"))

    if (!role || !expiresInDays || !maxUses) {
      throw new ApiError("Missing fields", 400)
    }

    const token = generateInviteToken()
    const expiresAt = new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000)

    const db = await getDb()
    const result = await db.collection("invite_links").insertOne({
      role,
      token,
      expiresAt,
      maxUses,
      usedCount: 0,
      createdAt: new Date(),
    })

    await logAudit({
      actorId: admin._id.toString(),
      action: "CREATE_INVITE",
      entityType: "INVITE",
      entityId: result.insertedId.toString(),
      metadata: { role, maxUses, expiresAt },
    })

    return NextResponse.redirect(new URL("/admin/invites", req.url))
  } catch (err) {
    return handleApiError(err)
  }
}
