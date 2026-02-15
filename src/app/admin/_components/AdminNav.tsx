import Link from "next/link"

export default function AdminNav() {
  return (
    <nav>
      <ul>
        <li><Link href="/admin">Home</Link></li>
        <li><Link href="/admin/users">Users</Link></li>
        <li><Link href="/admin/invites">Invites</Link></li>
        <li><Link href="/admin/campaigns">Campaigns</Link></li>
        <li><Link href="/admin/payouts">Payouts</Link></li>
        <li><Link href="/admin/wallets">Wallets</Link></li>
      </ul>
    </nav>
  )
}
