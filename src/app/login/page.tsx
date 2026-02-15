import { redirectIfAuthenticated } from "@/lib/auth/redirectIfAuthenticated"
import LoginClient from "./LoginClient"

export default async function LoginPage() {
  // ✅ runs on server
  await redirectIfAuthenticated()

  return (
    <main>
      <h1>Login</h1>
      <LoginClient />
    </main>
  )
}
