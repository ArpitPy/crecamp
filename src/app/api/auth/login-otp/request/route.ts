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
      return NextResponse.json({ success: true })
    }

    // 🔒 Rate limit per email
    rateLimit(`login_otp_request:${email}`, RATE_LIMITS.LOGIN)

    const db = await getDb()

    const user = await db.collection("users").findOne({
      email,
      status: "ACTIVE",
    })

    // 🚫 Prevent email enumeration
    if (!user) {
      return NextResponse.json({ success: true })
    }

    if (!user.emailVerified) {
      return NextResponse.json({ success: true })
    }

    const otp = generateOtp()

    await storeOtp({
      email,
      otp,
      purpose: "LOGIN",
      expiresInMinutes: 30,
    })

    await sendEmail({
      to: email,
      subject: "Login to Crecamp",
      html: otpEmailTemplate({
        otp,
        purpose: "login",
      }),
    })

    return NextResponse.json({ success: true })
  } catch (err) {
    return handleApiError(err)
  }
}
