import { getDb } from "@/lib/db/mongo"

type AuditAction =
  | "CREATE_INVITE"
  | "SUSPEND_USER"
  | "REINSTATE_USER"
  | "CREATOR_PAYOUT"

export async function logAudit(params: {
  actorId: string
  action: string
  entityType: string
  entityId: string
  metadata?: Record<string, unknown>
}) {
  const db = await getDb()

  await db.collection("audit_logs").insertOne({
    actorId: params.actorId,
    action: params.action,
    entityType: params.entityType,
    entityId: params.entityId,
    metadata: params.metadata ?? {},
    createdAt: new Date(),
  })
}
