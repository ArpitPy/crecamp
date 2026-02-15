"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

type Mode = "PASSWORD" | "OTP_REQUEST" | "OTP_VERIFY"

export default function LoginClient() {
  const router = useRouter()

  const [mode, setMode] = useState<Mode>("PASSWORD")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [otp, setOtp] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  // -------------------------
  // PASSWORD LOGIN
  // -------------------------
  async function handlePasswordLogin(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setMessage(null)
    setLoading(true)

    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    })

    const body = await res.json()
    setLoading(false)

    if (!res.ok) {
      setError(body.error || "Login failed")
      return
    }

    router.push(body.redirectTo)
  }

  // -------------------------
  // REQUEST OTP
  // -------------------------
  async function handleOtpRequest(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setMessage(null)
    setLoading(true)

    const res = await fetch("/api/auth/login-otp/request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    })

    setLoading(false)

    if (!res.ok) {
      setError("Failed to send OTP")
      return
    }

    setMessage("OTP sent to your email")
    setMode("OTP_VERIFY")
  }

  // -------------------------
  // VERIFY OTP
  // -------------------------
  async function handleOtpVerify(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setMessage(null)
    setLoading(true)

    const res = await fetch("/api/auth/login-otp/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, otp }),
    })

    const body = await res.json()
    setLoading(false)

    if (!res.ok) {
      setError(body.error || "Invalid OTP")
      return
    }

    router.push(body.redirectTo)
  }

  return (
    <>
      {/* PASSWORD MODE */}
      {mode === "PASSWORD" && (
        <form onSubmit={handlePasswordLogin}>
          <div>
            <label>Email</label>
            <input value={email} onChange={e => setEmail(e.target.value)} />
          </div>

          <div>
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
          </div>

          <button disabled={loading} type="submit">
            Login with Password
          </button>
        </form>
      )}

      {/* OTP REQUEST MODE */}
      {mode === "OTP_REQUEST" && (
        <form onSubmit={handleOtpRequest}>
          <div>
            <label>Email</label>
            <input value={email} onChange={e => setEmail(e.target.value)} />
          </div>

          <button disabled={loading} type="submit">
            Send OTP
          </button>
        </form>
      )}

      {/* OTP VERIFY MODE */}
      {mode === "OTP_VERIFY" && (
        <form onSubmit={handleOtpVerify}>
          <div>
            <label>OTP</label>
            <input value={otp} onChange={e => setOtp(e.target.value)} />
          </div>

          <button disabled={loading} type="submit">
            Verify OTP
          </button>
        </form>
      )}

      <hr />

      {/* MODE SWITCHES */}
      <div>
        {mode !== "PASSWORD" && (
          <button onClick={() => setMode("PASSWORD")}>
            Use password instead
          </button>
        )}

        {mode === "PASSWORD" && (
          <button onClick={() => setMode("OTP_REQUEST")}>
            Login with Email OTP
          </button>
        )}
      </div>

      {/* FORGOT PASSWORD */}
      <div>
        <button onClick={() => router.push("/forgot-password")}>
          Forgot password?
        </button>
      </div>

      {message && <p>{message}</p>}
      {error && <p>{error}</p>}
    </>
  )
}
