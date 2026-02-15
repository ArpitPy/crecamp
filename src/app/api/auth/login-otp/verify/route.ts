import { NextResponse } from "next/server";
import { getDb } from "@/lib/db/mongo";
import { ApiError } from "@/lib/errors/apiError";
import { handleApiError } from "@/lib/errors/errorHandler";
import { rateLimit } from "@/lib/security/rateLimiter";
import { RATE_LIMITS } from "@/lib/security/rateLimits";
import { verifyOtpOrThrow } from "@/lib/auth/verifyOtp";
import { setAuthCookie } from "@/lib/auth/setAuthCookie";

export async function POST(req: Request) {
  try {
    const { email, otp } = await req.json();

    if (!email || !otp) {
      throw new ApiError("Missing email or otp", 400);
    }

    // 🔒 Rate limit OTP verification
    rateLimit(`login_otp_verify:${email}`, RATE_LIMITS.OTP_VERIFY);

    const db = await getDb();

    const user = await db.collection("users").findOne({
      email,
      status: "ACTIVE",
    });

    // 🚫 Prevent user enumeration & block unverified emails
    if (!user || !user.emailVerified) {
      throw new ApiError("Invalid or expired OTP", 400);
    }

    // ✅ Centralized OTP verification
    await verifyOtpOrThrow({
      email,
      otp,
      purpose: "LOGIN",
    });

    // 🍪 Issue auth cookie (App Router style)
    await setAuthCookie(user._id.toString());

    return NextResponse.json({
      success: true,
      redirectTo:
        user.role === "ADMIN"
          ? "/admin"
          : user.role === "CREATOR"
          ? "/creator"
          : "/advertiser",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
