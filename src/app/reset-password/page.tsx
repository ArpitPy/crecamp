"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useState } from "react";
import { validatePasswordStrength } from "@/lib/auth/passwordPolicy";

export default function ResetPasswordPage() {
  const router = useRouter();
  const params = useSearchParams();
  const emailFromQuery = params.get("email") ?? "";

  const [email, setEmail] = useState(emailFromQuery);
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await fetch("/api/auth/forgot-password/reset", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, otp, newPassword }),
    });

    const body = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(body.error || "Reset failed");
      return;
    }

    router.push("/login");
  }

  return (
    <main>
      <h1>Reset Password</h1>

      <form onSubmit={handleSubmit}>
        <div>
          <label>Email</label>
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={!!emailFromQuery}
          />
        </div>

        <div>
          <label>OTP</label>
          <input value={otp} onChange={(e) => setOtp(e.target.value)} />
        </div>

        <div>
          <label>New Password</label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => {
              const value = e.target.value;
              setNewPassword(value);
              setPasswordError(validatePasswordStrength(value));
            }}
          />
          {passwordError && <p>{passwordError}</p>}
        </div>

        <button disabled={loading || !!passwordError} type="submit">
          Reset Password
        </button>
      </form>

      {error && <p>{error}</p>}
    </main>
  );
}
