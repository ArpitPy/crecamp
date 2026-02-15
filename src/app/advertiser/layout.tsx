import { ReactNode } from "react"
import { requireAdvertiserUI } from "@/lib/auth/requireAdvertiserUI"

export default async function AdvertiserLayout({
  children,
}: {
  children: ReactNode
}) {
  await requireAdvertiserUI()
  return <main>{children}</main>
}
