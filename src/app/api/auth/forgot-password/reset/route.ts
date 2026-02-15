import { NextResponse } from "next/server";
import { getDb } from "@/lib/db/mongo";
import { ApiError } from "@/lib/errors/apiError";
import { handleApiError } from "@/lib/errors/errorHandler";
import { rateLimit } from "@/lib/security/rateLimiter";
import { RATE_LIMITS } from "@/lib/security/rateLimits";
import { verifyOtpOrThrow } from "@/lib/auth/verifyOtp";
import { hashPassword } from "@/lib/auth/password";
import { validatePasswordStrength } from "@/lib/auth/passwordPolicy";

export async function POST(req: Request) {
  try {
    const { email, otp, newPassword } = await req.json();

    if (!email || !otp || !newPassword) {
      throw new ApiError("Missing fields", 400);
    }

    // 🔒 Rate limit reset attempts
    rateLimit(`reset_password:${email}`, RATE_LIMITS.OTP_VERIFY);

    // ✅ Centralized OTP verification (with attempts + lockout)
    await verifyOtpOrThrow({
      email,
      otp,
      purpose: "RESET_PASSWORD",
    });

    const passwordError = validatePasswordStrength(newPassword);
    if (passwordError) {
      throw new ApiError(passwordError, 400);
    }

    const passwordHash = await hashPassword(newPassword);
    const db = await getDb();

    await db.collection("users").updateOne(
      { email },
      {
        $set: { passwordHash },
        $inc: { sessionVersion: 1 },
      }
    );

    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}
