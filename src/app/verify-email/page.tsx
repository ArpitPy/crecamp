"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useState } from "react";

export default function VerifyEmailPage() {
  const router = useRouter();
  const params = useSearchParams();

  // Email comes from signup redirect: /verify-email?email=...
  const emailFromQuery = params.get("email") ?? "";

  const [email, setEmail] = useState(emailFromQuery);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, otp }),
    });

    const body = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(body.error || "Verification failed");
      return;
    }

    router.push("/login");
  }

  async function resendOtp() {
    setError(null);
    setMessage(null);

    const res = await fetch("/api/auth/verify-email/resend", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    if (res.ok) {
      setMessage("OTP resent to your email");
    }
  }

  return (
    <main>
      <h1>Verify Email</h1>

      <form onSubmit={handleVerify}>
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

        <button disabled={loading} type="submit">
          Verify
        </button>
      </form>

      <button onClick={resendOtp}>Resend OTP</button>

      {message && <p>{message}</p>}
      {error && <p>{error}</p>}
    </main>
  );
}
