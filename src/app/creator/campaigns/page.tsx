import CreatorNav from "../_components/CreatorNav"
import { serverFetch } from "@/lib/ui/serverFetch"

export default async function CreatorCampaignsPage() {
  const { campaigns } = await serverFetch(
    `${process.env.NEXT_PUBLIC_BASE_URL}/api/creator/campaigns/list`
  )

  return (
    <main>
      <h1>Available Campaigns</h1>
      <CreatorNav />

      <ul>
        {campaigns.map((c: any) => (
          <li key={c._id}>
            <p>{c.title}</p>
            <p>{c.description}</p>

            <form action="/api/creator/campaigns/enroll" method="post">
              <input type="hidden" name="campaignId" value={c._id} />
              <button type="submit">Enroll</button>
            </form>
          </li>
        ))}
      </ul>
    </main>
  )
}
