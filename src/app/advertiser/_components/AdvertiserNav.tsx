import Link from "next/link"

export default function AdvertiserNav() {
  return (
    <nav>
      <ul>
        <li><Link href="/advertiser">Home</Link></li>
        <li><Link href="/advertiser/campaigns">Campaigns</Link></li>
        <li><Link href="/advertiser/contracts">Contracts</Link></li>
        <li><Link href="/advertiser/wallet">Wallet</Link></li>
      </ul>
    </nav>
  )
}
