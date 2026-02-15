import { NextResponse } from "next/server"
import { requireRole } from "@/lib/auth/requireRole"
import { getDb } from "@/lib/db/mongo"
import { getOrCreateWallet } from "@/lib/wallet/getWallet"
import { handleApiError } from "@/lib/errors/errorHandler"

export async function GET() {
  try {
    const creator = await requireRole("CREATOR")

    const wallet = await getOrCreateWallet(creator._id)

    return NextResponse.json({
      wallet: {
        balance: wallet.balance,
        lockedBalance: wallet.lockedBalance,
      },
    })
  } catch (err) {
    return handleApiError(err)
  }
}
