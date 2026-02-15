import crypto from "crypto";
import { getDb } from "@/lib/db/mongo";

export type OtpPurpose = "VERIFY_EMAIL" | "LOGIN" | "RESET_PASSWORD";

export function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function hashOtp(otp: string) {
  return crypto.createHash("sha256").update(otp).digest("hex");
}

export async function storeOtp(params: {
  email: string;
  otp: string;
  purpose: string;
  expiresInMinutes: number;
}) {
  const db = await getDb();

  const expiresAt = new Date(Date.now() + params.expiresInMinutes * 60 * 1000);

  await db.collection("email_otps").insertOne({
    email: params.email,
    purpose: params.purpose,
    otpHash: hashOtp(params.otp),
    expiresAt,
    attempts: 0,
    createdAt: new Date(),
  });
}
