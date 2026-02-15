import CreatorNav from "../_components/CreatorNav"
import { serverFetch } from "@/lib/ui/serverFetch"

export default async function CreatorWalletPage() {
  const { wallet } = await serverFetch(
    `${process.env.NEXT_PUBLIC_BASE_URL}/api/creator/wallet`
  )

  return (
    <main>
      <h1>My Wallet</h1>
      <CreatorNav />

      <p>Balance: {wallet.balance}</p>
      <p>Locked: {wallet.lockedBalance}</p>
    </main>
  )
}
