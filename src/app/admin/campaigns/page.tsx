import AdminNav from "../_components/AdminNav"
import { serverFetch } from "@/lib/ui/serverFetch"

export default async function CampaignsPage() {
  const { campaigns } = await serverFetch(
    `${process.env.NEXT_PUBLIC_BASE_URL}/api/admin/campaigns/list`
  )

  return (
    <main>
      <h1>Campaigns</h1>
      <AdminNav />

      <ul>
        {campaigns.map((c: any) => (
          <li key={c._id}>
            {c.title} — {c.type} — {c.status}
          </li>
        ))}
      </ul>
    </main>
  )
}
