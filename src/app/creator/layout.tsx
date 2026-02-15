import { ReactNode } from "react"
import { requireCreatorUI } from "@/lib/auth/requireCreatorUI"

export default async function CreatorLayout({
  children,
}: {
  children: ReactNode
}) {
  await requireCreatorUI()

  return <main>{children}</main>
}
