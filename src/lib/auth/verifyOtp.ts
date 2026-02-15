import { getDb } from "@/lib/db/mongo"
import { ApiError } from "@/lib/errors/apiError"
import { hashOtp } from "./otp"

const MAX_ATTEMPTS = 5
const LOCK_MINUTES = 15

export async function verifyOtpOrThrow(params: {
  email: string
  otp: string
  purpose: string
}) {
  const db = await getDb()

  const record = await db.collection("email_otps").findOne({
    email: params.email,
    purpose: params.purpose,
    expiresAt: { $gt: new Date() },
  })

  if (!record) {
    throw new ApiError("Invalid or expired OTP", 400)
  }

  // 🔒 Check lock
  if (record.lockedUntil && record.lockedUntil > new Date()) {
    throw new ApiError("Too many attempts. Try again later.", 429)
  }

  // ❌ Wrong OTP
  if (record.otpHash !== hashOtp(params.otp)) {
    const attempts = (record.attempts ?? 0) + 1

    const update: any = { attempts }

    if (attempts >= MAX_ATTEMPTS) {
      update.lockedUntil = new Date(
        Date.now() + LOCK_MINUTES * 60 * 1000
      )
    }

    await db.collection("email_otps").updateOne(
      { _id: record._id },
      { $set: update }
    )

    throw new ApiError("Invalid or expired OTP", 400)
  }

  // ✅ Success → cleanup all OTPs for this email+purpose
  await db.collection("email_otps").deleteMany({
    email: params.email,
    purpose: params.purpose,
  })
}
