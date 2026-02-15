import { NextResponse } from "next/server"
import { getDb } from "@/lib/db/mongo"
import { handleApiError } from "@/lib/errors/errorHandler"
import { rateLimit } from "@/lib/security/rateLimiter"
import { RATE_LIMITS } from "@/lib/security/rateLimits"
import { generateOtp, storeOtp } from "@/lib/auth/otp"
import { sendEmail } from "@/lib/email/resend"
import { otpEmailTemplate } from "@/lib/email/templates"

export async function POST(req: Request) {
  try {
    const { email } = await req.json()

    if (!email) {
      // prevent email probing
      return NextResponse.json({ success: true })
    }

    rateLimit(`forgot_password:${email}`, RATE_LIMITS.LOGIN)

    const db = await getDb()

    const user = await db.collection("users").findOne({
      email,
      status: "ACTIVE",
    })

    // 🚫 Prevent email enumeration
    if (!user) {
      return NextResponse.json({ success: true })
    }

    const otp = generateOtp()

    await storeOtp({
      email,
      otp,
      purpose: "RESET_PASSWORD",
      expiresInMinutes: 30,
    })

    await sendEmail({
      to: email,
      subject: "Reset your Crecamp password",
      html: otpEmailTemplate({
        otp,
        purpose: "reset",
      }),
    })

    return NextResponse.json({ success: true })
  } catch (err) {
    return handleApiError(err)
  }
}
