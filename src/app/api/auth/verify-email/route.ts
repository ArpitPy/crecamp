import { NextResponse } from "next/server"
import { getDb } from "@/lib/db/mongo"
import { ApiError } from "@/lib/errors/apiError"
import { handleApiError } from "@/lib/errors/errorHandler"
import { rateLimit } from "@/lib/security/rateLimiter"
import { RATE_LIMITS } from "@/lib/security/rateLimits"
import { verifyOtpOrThrow } from "@/lib/auth/verifyOtp"

export async function POST(req: Request) {
  try {
    const { email, otp } = await req.json()

    if (!email || !otp) {
      throw new ApiError("Missing email or otp", 400)
    }

    // 🔒 Rate limit OTP verification
    rateLimit(`verify_email:${email}`, RATE_LIMITS.OTP_VERIFY)

    // ✅ Centralized OTP verification
    await verifyOtpOrThrow({
      email,
      otp,
      purpose: "VERIFY_EMAIL",
    })

    const db = await getDb()

    // ✅ Mark email as verified
    await db.collection("users").updateOne(
      { email },
      { $set: { emailVerified: true } }
    )

    return NextResponse.json({ success: true })
  } catch (err) {
    return handleApiError(err)
  }
}
