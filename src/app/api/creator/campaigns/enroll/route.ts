import { NextResponse } from "next/server"
import { ObjectId } from "mongodb"
import { requireRole } from "@/lib/auth/requireRole"
import { requireVerified } from "@/lib/auth/requireVerifiedUser"
import { getDb } from "@/lib/db/mongo"
import { ApiError } from "@/lib/errors/apiError"
import { handleApiError } from "@/lib/errors/errorHandler"
import { rateLimit } from "@/lib/security/rateLimiter"
import { RATE_LIMITS } from "@/lib/security/rateLimits"

export async function POST(req: Request) {
  try {
    const creator = await requireRole("CREATOR")
    requireVerified(creator)

    rateLimit(`enroll:${creator._id.toString()}`, RATE_LIMITS.ENROLL)

    // ✅ READ FORM DATA (NOT JSON)
    const form = await req.formData()
    const campaignId = form.get("campaignId") as string

    if (!campaignId) {
      throw new ApiError("Missing campaignId", 400)
    }

    const db = await getDb()

    const campaign = await db.collection("campaigns").findOne({
      _id: new ObjectId(campaignId),
      status: "ACTIVE",
    })

    if (!campaign) {
      throw new ApiError("Campaign not found or inactive", 404)
    }

    // Prevent duplicate enrollment
    const existing = await db.collection("contracts").findOne({
      campaignId: campaign._id,
      creatorId: creator._id,
    })

    if (existing) {
      throw new ApiError("Already enrolled in this campaign", 409)
    }

    // Create contract (APPROVED_UNFUNDED)
    await db.collection("contracts").insertOne({
      campaignId: campaign._id,
      creatorId: creator._id,
      advertiserId: campaign.advertiserId,
      payoutFormulaSnapshot: campaign.payoutFormula,
      calculatedPayout: 0, // calculated later after approval
      state: "APPROVED_UNFUNDED",
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    return NextResponse.redirect(
      new URL("/creator/contracts", req.url)
    )
  } catch (err) {
    return handleApiError(err)
  }
}
