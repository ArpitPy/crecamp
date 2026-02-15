import { ObjectId } from "mongodb"

export type Wallet = {
  _id: ObjectId
  userId: ObjectId
  balance: number
  lockedBalance: number
  updatedAt: Date
}
