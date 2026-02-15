"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

export default function SignupClient() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [inviteToken, setInviteToken] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, inviteToken }),
    })

    const body = await res.json()
    setLoading(false)

    if (!res.ok) {
      setError(body.error || "Signup failed")
      return
    }

    router.push(`/verify-email?email=${encodeURIComponent(email)}`)
  }

  return (
    <form onSubmit={handleSubmit}>
      <input value={email} onChange={e => setEmail(e.target.value)} />
      <input
        type="password"
        value={password}
        onChange={e => setPassword(e.target.value)}
      />
      <input
        value={inviteToken}
        onChange={e => setInviteToken(e.target.value)}
      />
      <button disabled={loading}>Signup</button>
      {error && <p>{error}</p>}
    </form>
  )
}
