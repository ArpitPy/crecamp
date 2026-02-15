import { redirect } from "next/navigation"
import { getCurrentUserIfExists } from "./getCurrentUserIfExists"

export async function redirectIfAuthenticated() {
  const user = await getCurrentUserIfExists()
  if (!user) return

  if (user.role === "ADMIN") redirect("/admin")
  if (user.role === "CREATOR") redirect("/creator")
  redirect("/advertiser")
}
