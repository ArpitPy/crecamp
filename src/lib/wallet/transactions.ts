import { getDb } from "@/lib/db/mongo"
import { ObjectId } from "mongodb"

export async function createTransaction(params: {
  walletId: ObjectId
  type: "CREDIT" | "DEBIT"
  amount: number
  reason: string
  referenceId: string
}) {
  const db = await getDb()

  await db.collection("transactions").insertOne({
    walletId: params.walletId,
    type: params.type,
    amount: params.amount,
    reason: params.reason,
    referenceId: params.referenceId,
    createdAt: new Date(),
  })
}
