import CreatorNav from "../_components/CreatorNav"
import { serverFetch } from "@/lib/ui/serverFetch"

export default async function CreatorContractsPage() {
  const { contracts } = await serverFetch(
    `${process.env.NEXT_PUBLIC_BASE_URL}/api/creator/contracts/list`
  )

  return (
    <main>
      <h1>My Contracts</h1>
      <CreatorNav />

      <ul>
        {contracts.map((c: any) => (
          <li key={c._id}>
            <p>Campaign: {c.campaignTitle}</p>
            <p>Status: {c.state}</p>
            <p>Payout: {c.calculatedPayout}</p>

            {c.state === "ACTIVE_FUNDED" && (
              <form action="/api/creator/contracts/submit" method="post">
                <input type="hidden" name="contractId" value={c._id} />
                <input
                  name="submissionLink"
                  placeholder="Video link"
                />
                <button type="submit">Submit</button>
              </form>
            )}
          </li>
        ))}
      </ul>
    </main>
  )
}
