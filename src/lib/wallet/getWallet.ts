import { getDb } from "@/lib/db/mongo"
import { ObjectId } from "mongodb"
import { ApiError } from "@/lib/errors/apiError"
import { Wallet } from "./types"

export async function getOrCreateWallet(userId: ObjectId): Promise<Wallet> {
  const db = await getDb()

  const existing = await db
    .collection<Wallet>("wallets")
    .findOne({ userId })

  if (existing) {
    return existing
  }

  const insertResult = await db.collection("wallets").insertOne({
    userId,
    balance: 0,
    lockedBalance: 0,
    updatedAt: new Date(),
  })

  const created = await db
    .collection<Wallet>("wallets")
    .findOne({ _id: insertResult.insertedId })

  if (!created) {
    // This should never happen — but money code must be defensive
    throw new ApiError("Wallet creation failed", 500)
  }

  return created
}
