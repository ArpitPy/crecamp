import CreatorNav from "../_components/CreatorNav"
import { serverFetch } from "@/lib/ui/serverFetch"

export default async function CreatorAffiliatePage() {
  const { campaigns } = await serverFetch(
    `${process.env.NEXT_PUBLIC_BASE_URL}/api/creator/affiliate/list`
  )

  return (
    <main>
      <h1>Affiliate Campaigns</h1>
      <CreatorNav />

      <ul>
        {campaigns.map((c: any) => (
          <li key={c._id}>
            <p>{c.title}</p>

            <p>
              Affiliate link:
              <br />
              <code>
                {process.env.NEXT_PUBLIC_BASE_URL}/a/{c._id}/{c.creatorId}
              </code>
            </p>
          </li>
        ))}
      </ul>
    </main>
  )
}
