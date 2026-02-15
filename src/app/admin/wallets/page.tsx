import AdminNav from "../_components/AdminNav"
import { serverFetch } from "@/lib/ui/serverFetch"

export default async function WalletsPage() {
  const { wallets } = await serverFetch(
    `${process.env.NEXT_PUBLIC_BASE_URL}/api/admin/wallets/list`
  )

  return (
    <main>
      <h1>Wallets</h1>
      <AdminNav />

      <ul>
        {wallets.map((w: any) => (
          <li key={w._id}>
            User {w.userId} — Balance {w.balance} — Locked {w.lockedBalance}
          </li>
        ))}
      </ul>
    </main>
  )
}
