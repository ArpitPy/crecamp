import { redirectIfAuthenticated } from "@/lib/auth/redirectIfAuthenticated"
import SignupClient from "./SignupClient"

export default async function SignupPage() {
  await redirectIfAuthenticated()

  return (
    <main>
      <h1>Signup</h1>
      <SignupClient />
    </main>
  )
}
