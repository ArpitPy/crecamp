import { ReactNode } from "react"
import { requireAdminUI } from "@/lib/auth/requireAdminUI"

export default async function AdminLayout({
  children,
}: {
  children: ReactNode
}) {
  await requireAdminUI()

  return (
    <main>
      {children}
    </main>
  )
}
