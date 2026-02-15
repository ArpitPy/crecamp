import AdvertiserNav from "../_components/AdvertiserNav"
import { serverFetch } from "@/lib/ui/serverFetch"

export default async function AdvertiserCampaignsPage() {
  const { campaigns } = await serverFetch(
    `${process.env.NEXT_PUBLIC_BASE_URL}/api/advertiser/campaigns/list`
  )

  return (
    <main>
      <h1>My Campaigns</h1>
      <AdvertiserNav />

      <form action="/api/advertiser/campaigns/create" method="post">
        <input name="title" placeholder="Title" />
        <input name="description" placeholder="Description" />
        <select name="type">
          <option value="VIDEO">VIDEO</option>
          <option value="AFFILIATE">AFFILIATE</option>
        </select>
        <input name="payoutFormula" placeholder="₹ per 1000 followers" />
        <input name="landingUrl" placeholder="Affiliate landing URL" />
        <button type="submit">Create Campaign</button>
      </form>

      <ul>
        {campaigns.map((c: any) => (
          <li key={c._id}>
            {c.title} — {c.status}
          </li>
        ))}
      </ul>
    </main>
  )
}
