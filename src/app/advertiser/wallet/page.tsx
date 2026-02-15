import AdvertiserNav from "../_components/AdvertiserNav"
import { serverFetch } from "@/lib/ui/serverFetch"

export default async function AdvertiserWalletPage() {
  const { wallet } = await serverFetch(
    `${process.env.NEXT_PUBLIC_BASE_URL}/api/advertiser/wallet`
  )

  return (
    <main>
      <h1>Wallet</h1>
      <AdvertiserNav />

      <p>Balance: {wallet.balance}</p>
      <p>Locked: {wallet.lockedBalance}</p>
    </main>
  )
}
