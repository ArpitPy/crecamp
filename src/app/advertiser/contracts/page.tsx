import AdvertiserNav from "../_components/AdvertiserNav"
import { serverFetch } from "@/lib/ui/serverFetch"

export default async function AdvertiserContractsPage() {
  const { contracts } = await serverFetch(
    `${process.env.NEXT_PUBLIC_BASE_URL}/api/advertiser/contracts/list`
  )

  return (
    <main>
      <h1>Contracts</h1>
      <AdvertiserNav />

      <ul>
        {contracts.map((c: any) => (
          <li key={c._id}>
            <p>Campaign: {c.campaignTitle}</p>
            <p>Status: {c.state}</p>

            {c.state === "APPROVED_UNFUNDED" && (
              <form action="/api/advertiser/contracts/approve" method="post">
                <input type="hidden" name="contractId" value={c._id} />
                <button type="submit">Approve & Fund</button>
              </form>
            )}

            {c.state === "SUBMITTED" && (
              <>
                <a href={c.submissionLink} target="_blank">View Submission</a>

                <form action="/api/advertiser/contracts/review" method="post">
                  <input type="hidden" name="contractId" value={c._id} />
                  <input name="decision" value="ACCEPTED" type="hidden" />
                  <button type="submit">Accept</button>
                </form>

                <form action="/api/advertiser/contracts/review" method="post">
                  <input type="hidden" name="contractId" value={c._id} />
                  <input name="decision" value="REJECTED" type="hidden" />
                  <input name="reason" placeholder="Rejection reason" />
                  <button type="submit">Reject</button>
                </form>
              </>
            )}
          </li>
        ))}
      </ul>
    </main>
  )
}
