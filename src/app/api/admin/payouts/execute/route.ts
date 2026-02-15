import { NextResponse } from "next/server"
import { ObjectId } from "mongodb"
import { requireRole } from "@/lib/auth/requireRole"
import { getDb } from "@/lib/db/mongo"
import { ApiError } from "@/lib/errors/apiError"
import { handleApiError } from "@/lib/errors/errorHandler"
import { getOrCreateWallet } from "@/lib/wallet/getWallet"
import { createTransaction } from "@/lib/wallet/transactions"
import { logAudit } from "@/lib/audit/auditLogger"
import { assertPositive } from "@/lib/payouts/guards"
import { rateLimit } from "@/lib/security/rateLimiter"
import { RATE_LIMITS } from "@/lib/security/rateLimits"

export async function POST(req: Request) {
  try {
    const admin = await requireRole("ADMIN")

    // 🔒 Rate limit admin payouts
    rateLimit(`admin_payout:${admin._id.toString()}`, RATE_LIMITS.ADMIN_PAYOUT)

    // ✅ Read from form data (NOT JSON)
    const form = await req.formData()
    const contractId = form.get("contractId") as string

    if (!contractId) {
      throw new ApiError("Missing contractId", 400)
    }

    const db = await getDb()

    const contract = await db.collection("contracts").findOne({
      _id: new ObjectId(contractId),
    })

    if (!contract) throw new ApiError("Contract not found", 404)

    if (contract.state === "PAYMENT_COMPLETED") {
      throw new ApiError("Payout already completed", 409)
    }

    if (contract.state !== "ACCEPTED") {
      throw new ApiError("Contract not eligible for payout", 400)
    }

    const payoutAmount = contract.calculatedPayout
    assertPositive(payoutAmount, "Invalid payout amount")

    const advertiserWallet = await getOrCreateWallet(contract.advertiserId)
    const creatorWallet = await getOrCreateWallet(contract.creatorId)

    if (advertiserWallet.lockedBalance < payoutAmount) {
      throw new ApiError("Insufficient locked balance", 400)
    }

    // 1️⃣ Debit advertiser wallet (locked + balance)
    await db.collection("wallets").updateOne(
      { _id: advertiserWallet._id },
      {
        $inc: {
          lockedBalance: -payoutAmount,
          balance: -payoutAmount,
        },
        $set: { updatedAt: new Date() },
      }
    )

    await createTransaction({
      walletId: advertiserWallet._id,
      type: "DEBIT",
      amount: payoutAmount,
      reason: "CREATOR_PAYOUT",
      referenceId: contract._id.toString(),
    })

    // 2️⃣ Credit creator wallet
    await db.collection("wallets").updateOne(
      { _id: creatorWallet._id },
      {
        $inc: { balance: payoutAmount },
        $set: { updatedAt: new Date() },
      }
    )

    await createTransaction({
      walletId: creatorWallet._id,
      type: "CREDIT",
      amount: payoutAmount,
      reason: "CONTRACT_EARNINGS",
      referenceId: contract._id.toString(),
    })

    // 3️⃣ Finalize contract
    await db.collection("contracts").updateOne(
      { _id: contract._id },
      {
        $set: {
          state: "PAYMENT_COMPLETED",
          updatedAt: new Date(),
        },
      }
    )

    // 4️⃣ Audit log (MATCHES YOUR ENUM)
    await logAudit({
      actorId: admin._id.toString(),
      action: "CREATOR_PAYOUT",
      entityType: "CONTRACT",
      entityId: contract._id.toString(),
      metadata: {
        amount: payoutAmount,
        creatorId: contract.creatorId.toString(),
      },
    })

    // ✅ Redirect back to admin payouts page (form UX)
    return NextResponse.redirect(new URL("/admin/payouts", req.url))
  } catch (err) {
    return handleApiError(err)
  }
}
