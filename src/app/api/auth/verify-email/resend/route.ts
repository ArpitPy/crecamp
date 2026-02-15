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
      // prevent probing
      return NextResponse.json({ success: true })
    }

    // 🔒 Rate limit resend attempts
    rateLimit(`verify_email_resend:${email}`, RATE_LIMITS.OTP_VERIFY)

    const db = await getDb()

    const user = await db.collection("users").findOne({
      email,
      status: "ACTIVE",
    })

    // 🚫 Prevent email enumeration
    if (!user) {
      return NextResponse.json({ success: true })
    }

    // ✅ Do not resend if already verified
    if (user.emailVerified) {
      return NextResponse.json({ success: true })
    }

    const otp = generateOtp()

    await storeOtp({
      email,
      otp,
      purpose: "VERIFY_EMAIL",
      expiresInMinutes: 30,
    })

    await sendEmail({
      to: email,
      subject: "Verify your Crecamp email",
      html: otpEmailTemplate({
        otp,
        purpose: "verify",
      }),
    })

    return NextResponse.json({ success: true })
  } catch (err) {
    return handleApiError(err)
  }
}
