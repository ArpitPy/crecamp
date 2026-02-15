import { redirect } from "next/navigation"
import { getCurrentUser } from "@/lib/auth/getCurrentUser"

export default async function DashboardRedirect() {
  const user = await getCurrentUser()

  if (user.role === "ADMIN") redirect("/admin")
  if (user.role === "CREATOR") redirect("/creator")
  redirect("/advertiser")
}
