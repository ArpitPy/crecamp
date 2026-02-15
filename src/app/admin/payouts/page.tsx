import AdminNav from "../_components/AdminNav"
import { serverFetch } from "@/lib/ui/serverFetch"

export default async function PayoutsPage() {
  const { contracts } = await serverFetch(
    `${process.env.NEXT_PUBLIC_BASE_URL}/api/admin/payouts/pending`
  )

  return (
    <main>
      <h1>Pending Payouts</h1>
      <AdminNav />

      <ul>
        {contracts.map((c: any) => (
          <li key={c._id}>
            Contract {c._id} — Amount {c.calculatedPayout}

            <form action="/api/admin/payouts/execute" method="post">
              <input type="hidden" name="contractId" value={c._id} />
              <button type="submit">Execute Payout</button>
            </form>
          </li>
        ))}
      </ul>
    </main>
  )
}
