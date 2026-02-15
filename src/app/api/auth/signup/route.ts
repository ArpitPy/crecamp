import { NextResponse } from "next/server";
import { getDb } from "@/lib/db/mongo";
import { ApiError } from "@/lib/errors/apiError";
import { handleApiError } from "@/lib/errors/errorHandler";
import { hashPassword } from "@/lib/auth/password";
import { rateLimit } from "@/lib/security/rateLimiter";
import { RATE_LIMITS } from "@/lib/security/rateLimits";
import { validate } from "@/lib/validation/validate";
import { signupSchema } from "@/lib/validation/schemas";

import { generateOtp, storeOtp } from "@/lib/auth/otp";
import { sendEmail } from "@/lib/email/resend";
import { otpEmailTemplate } from "@/lib/email/templates";
import { validatePasswordStrength } from "@/lib/auth/passwordPolicy";

export async function POST(req: Request) {
  try {
    const { email, password, inviteToken } = validate(
      signupSchema,
      await req.json()
    );

    if (!email || !password || !inviteToken) {
      throw new ApiError("Missing required fields", 400);
    }

    // 🔒 Rate limit signup attempts per email
    rateLimit(`signup:${email}`, RATE_LIMITS.LOGIN);

    const db = await getDb();

    // 🔑 Validate invite
    const invite = await db
      .collection("invite_links")
      .findOne({ token: inviteToken });

    if (!invite) throw new ApiError("Invalid invite token", 400);
    if (invite.expiresAt < new Date())
      throw new ApiError("Invite expired", 400);
    if (invite.usedCount >= invite.maxUses)
      throw new ApiError("Invite exhausted", 400);

    // 🚫 Prevent duplicate accounts
    const existing = await db.collection("users").findOne({ email });
    if (existing) throw new ApiError("Email already registered", 409);

    const passwordError = validatePasswordStrength(password);
    if (passwordError) {
      throw new ApiError(passwordError, 400);
    }

    // 🔐 Hash password
    const passwordHash = await hashPassword(password);

    // 👤 Create user (unverified)
    const result = await db.collection("users").insertOne({
      email,
      passwordHash,
      role: invite.role,
      emailVerified: false,
      status: "ACTIVE",
      sessionVersion: 1,
      createdAt: new Date(),
    });

    // 📉 Consume invite
    await db
      .collection("invite_links")
      .updateOne({ _id: invite._id }, { $inc: { usedCount: 1 } });

    // 🔢 Generate email verification OTP
    const otp = generateOtp();

    await storeOtp({
      email,
      otp,
      purpose: "VERIFY_EMAIL",
      expiresInMinutes: 30,
    });

    // 📧 Send verification email
    await sendEmail({
      to: email,
      subject: "Verify your Crecamp account",
      html: otpEmailTemplate({
        otp,
        purpose: "verify",
      }),
    });

    return NextResponse.json({
      success: true,
      message: "Signup successful. Verify your email using the OTP sent.",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
