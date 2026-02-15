import AdminNav from "../_components/AdminNav"
import { serverFetch } from "@/lib/ui/serverFetch"

export default async function UsersPage() {
  const { users } = await serverFetch(
    `${process.env.NEXT_PUBLIC_BASE_URL}/api/admin/users/list`
  )

  return (
    <main>
      <h1>Users</h1>
      <AdminNav />

      <ul>
        {users.map((u: any) => (
          <li key={u._id}>
            {u.email} — {u.role} — {u.status}

            {u.status === "ACTIVE" ? (
              <form action="/api/admin/users/suspend" method="post">
                <input type="hidden" name="userId" value={u._id} />
                <button type="submit">Suspend</button>
              </form>
            ) : (
              <form action="/api/admin/users/reinstate" method="post">
                <input type="hidden" name="userId" value={u._id} />
                <button type="submit">Reinstate</button>
              </form>
            )}
          </li>
        ))}
      </ul>
    </main>
  )
}
