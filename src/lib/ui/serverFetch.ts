import { cookies } from "next/headers"

export async function serverFetch(url: string) {
  const cookieStore = await cookies()

  const cookieHeader = cookieStore
    .getAll()
    .map(c => `${c.name}=${c.value}`)
    .join("; ")

  const res = await fetch(url, {
    cache: "no-store",
    headers: {
      cookie: cookieHeader,
    },
  })

  if (!res.ok) {
    throw new Error(`Request failed: ${res.status}`)
  }

  return res.json()
}
