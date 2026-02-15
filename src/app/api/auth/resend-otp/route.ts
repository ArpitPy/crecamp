import { NextResponse } from "next/server";
import { getDb } from "@/lib/db/mongo";
import { createEmailOtp } from "@/lib/auth/emailOtp";
import { ApiError } from "@/lib/errors/apiError";
import { handleApiError } from "@/lib/errors/errorHandler";
import { rateLimit } from "@/lib/security/rateLimiter";
import { RATE_LIMITS } from "@/lib/security/rateLimits";

export async function POST(req: Request) {
  try {
    const { userId } = await req.json();
    if (!userId) throw new ApiError("Missing userId", 400);

    rateLimit(`otp_resend:${userId}`, RATE_LIMITS.OTP_RESEND);

    const db = await getDb();
    const user = await db
      .collection("users")
      .findOne({ _id: new (require("mongodb").ObjectId)(userId) });
    if (!user) throw new ApiError("User not found", 404);
    if (user.emailVerified) throw new ApiError("Email already verified", 400);

    await createEmailOtp(userId);

    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}
