import { NextResponse } from "next/server"
import { ObjectId } from "mongodb"
import { requireRole } from "@/lib/auth/requireRole"
import { getDb } from "@/lib/db/mongo"
import { ApiError } from "@/lib/errors/apiError"
import { handleApiError } from "@/lib/errors/errorHandler"
import { ContractState } from "@/lib/campaign/types"
import { requireVerified } from "@/lib/auth/requireVerifiedUser"

export async function POST(req: Request) {
  try {
    const advertiser = await requireRole("ADVERTISER")
    requireVerified(advertiser)
    const { campaignId, creatorId, calculatedPayout } = await req.json()

    if (!campaignId || !creatorId || !calculatedPayout) {
      throw new ApiError("Missing fields", 400)
    }

    const db = await getDb()

    const campaign = await db.collection("campaigns").findOne({
      _id: new ObjectId(campaignId),
      advertiserId: advertiser._id,
    })

    if (!campaign) throw new ApiError("Campaign not found", 404)

    const existingContract = await db.collection("contracts").findOne({
      campaignId: campaign._id,
      creatorId: new ObjectId(creatorId),
    })

    if (existingContract) {
      throw new ApiError("Contract already exists", 409)
    }

    const result = await db.collection("contracts").insertOne({
      campaignId: campaign._id,
      creatorId: new ObjectId(creatorId),
      advertiserId: advertiser._id,
      payoutFormulaSnapshot: campaign.payoutFormula,
      calculatedPayout,
      state: "APPROVED_UNFUNDED" satisfies ContractState,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    return NextResponse.json({ contractId: result.insertedId })
  } catch (err) {
    return handleApiError(err)
  }
}
