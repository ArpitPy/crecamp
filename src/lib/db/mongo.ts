import { MongoClient, Db } from "mongodb"
import { env } from "@/lib/env/env"

declare global {
  // eslint-disable-next-line no-var
  var _mongoClient: MongoClient | null
  var _mongoDb: Db | null
}

let client: MongoClient
let db: Db

export async function getDb(): Promise<Db> {
  if (global._mongoDb) {
    return global._mongoDb
  }

  if (!global._mongoClient) {
    global._mongoClient = new MongoClient(env.MONGODB_URI, {
      maxPoolSize: 10,
    })
    await global._mongoClient.connect()
  }

  client = global._mongoClient
  db = client.db() // uses db from URI (test/crecamp)

  global._mongoDb = db
  return db
}
