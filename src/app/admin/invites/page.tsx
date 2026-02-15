import AdminNav from "../_components/AdminNav"
import { serverFetch } from "@/lib/ui/serverFetch"

export default async function InvitesPage() {
  const { invites } = await serverFetch(
    `${process.env.NEXT_PUBLIC_BASE_URL}/api/admin/invites/list`
  )

  return (
    <main>
      <h1>Invites</h1>
      <AdminNav />

      <form action="/api/admin/invites/create" method="post">
        <label>Role</label>
        <select name="role">
          <option value="CREATOR">CREATOR</option>
          <option value="ADVERTISER">ADVERTISER</option>
        </select>

        <label>Expires (days)</label>
        <input name="expiresInDays" defaultValue="7" />

        <label>Max Uses</label>
        <input name="maxUses" defaultValue="1" />

        <button type="submit">Create Invite</button>
      </form>

      <ul>
        {invites.map((i: any) => (
          <li key={i._id}>
            {i.role} — {i.token} — used {i.usedCount}/{i.maxUses}
          </li>
        ))}
      </ul>
    </main>
  )
}
