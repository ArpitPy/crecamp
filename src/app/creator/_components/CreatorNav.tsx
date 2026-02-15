import Link from "next/link"

export default function CreatorNav() {
  return (
    <nav>
      <ul>
        <li><Link href="/creator">Home</Link></li>
        <li><Link href="/creator/campaigns">Campaigns</Link></li>
        <li><Link href="/creator/contracts">My Contracts</Link></li>
        <li><Link href="/creator/wallet">Wallet</Link></li>
      </ul>
    </nav>
  )
}
