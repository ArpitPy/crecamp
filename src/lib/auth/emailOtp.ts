import { getDb } from "@/lib/db/mongo"
import { generateOtp } from "./otp"
import { ApiError } from "@/lib/errors/apiError"

const OTP_EXPIRY_MINUTES = 30
const MAX_ATTEMPTS = 3

export async function createEmailOtp(userId: string) {
  const db = await getDb()
  const otp = generateOtp()

  const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000)

  await db.collection("email_otps").insertOne({
    userId,
    otp,
    attempts: 0,
    expiresAt,
    createdAt: new Date(),
  })

  // 🚧 TEMP: replace with email service later
  console.log(`📧 OTP for user ${userId}: ${otp}`)
}

export async function verifyEmailOtp(userId: string, otp: string) {
  const db = await getDb()

  const record = await db.collection("email_otps").findOne({ userId })

  if (!record) {
    throw new ApiError("OTP not found", 400)
  }

  if (record.expiresAt < new Date()) {
    throw new ApiError("OTP expired", 400)
  }

  if (record.attempts >= MAX_ATTEMPTS) {
    throw new ApiError("Too many attempts", 429)
  }

  if (record.otp !== otp) {
    await db.collection("email_otps").updateOne(
      { _id: record._id },
      { $inc: { attempts: 1 } }
    )
    throw new ApiError("Invalid OTP", 400)
  }

  // success → cleanup
  await db.collection("email_otps").deleteOne({ _id: record._id })
}
