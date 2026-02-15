import { NextResponse } from "next/server";
import { getDb } from "@/lib/db/mongo";
import { verifyPassword } from "@/lib/auth/password";
import { ApiError } from "@/lib/errors/apiError";
import { handleApiError } from "@/lib/errors/errorHandler";
import { rateLimit } from "@/lib/security/rateLimiter";
import { RATE_LIMITS } from "@/lib/security/rateLimits";
import { validate } from "@/lib/validation/validate";
import { loginSchema } from "@/lib/validation/schemas";
import { setAuthCookie } from "@/lib/auth/setAuthCookie";

export async function POST(req: Request) {
  try {
    const { email, password } = validate(loginSchema, await req.json());

    if (!email || !password) {
      throw new ApiError("Missing credentials", 400);
    }

    rateLimit(`login:${email}`, RATE_LIMITS.LOGIN);

    const db = await getDb();
    const user = await db.collection("users").findOne({ email });

    if (!user) {
      throw new ApiError("Invalid credentials", 401);
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      throw new ApiError("Invalid credentials", 401);
    }

    // 🍪 SINGLE SOURCE OF TRUTH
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
