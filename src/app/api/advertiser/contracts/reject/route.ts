import { NextResponse } from "next/server"
import { ObjectId } from "mongodb"
import { requireRole } from "@/lib/auth/requireRole"
import { getDb } from "@/lib/db/mongo"
import { ApiError } from "@/lib/errors/apiError"
import { handleApiError } from "@/lib/errors/errorHandler"
import { assertContractState } from "@/lib/contracts/guards"

export async function POST(req: Request) {
  try {
    const advertiser = await requireRole("ADVERTISER")
    const { contractId, reason } = await req.json()

    if (!contractId || !reason) {
      throw new ApiError("Missing fields", 400)
    }

    const db = await getDb()
    const contract = await db.collection("contracts").findOne({
      _id: new ObjectId(contractId),
      advertiserId: advertiser._id,
    })

    if (!contract) throw new ApiError("Contract not found", 404)

    assertContractState(contract.state, ["SUBMITTED"])

    await db.collection("contracts").updateOne(
      { _id: contract._id },
      {
        $set: {
          state: "REJECTED",
          rejectionReason: reason,
          updatedAt: new Date(),
        },
      }
    )

    return NextResponse.json({ success: true })
  } catch (err) {
    return handleApiError(err)
  }
}
