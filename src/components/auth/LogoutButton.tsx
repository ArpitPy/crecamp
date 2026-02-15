"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"

type LogoutButtonProps = {
  onLogout?: () => void // optional hook for parent
}

export default function LogoutButton({ onLogout }: LogoutButtonProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function handleLogout() {
    if (loading) return

    setLoading(true)

    await fetch("/api/auth/logout", {
      method: "POST",
    })

    setLoading(false)

    onLogout?.()

    // Force refresh auth state
    router.push("/login")
    router.refresh()
  }

  return (
    <button onClick={handleLogout} disabled={loading}>
      Logout
    </button>
  )
}
