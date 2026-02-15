import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth/requireRole";
import { getDb } from "@/lib/db/mongo";
import { ApiError } from "@/lib/errors/apiError";
import { handleApiError } from "@/lib/errors/errorHandler";
import { logAudit } from "@/lib/audit/auditLogger";

export async function POST(req: Request) {
  try {
    const advertiser = await requireRole("ADVERTISER");

    // ✅ Read from FormData (not JSON)
    const form = await req.formData();

    const title = form.get("title") as string;
    const description = form.get("description") as string;
    const type = form.get("type") as string;
    const payoutFormula = form.get("payoutFormula") as string;
    const landingUrl = form.get("landingUrl") as string;

    if (type === "AFFILIATE" && !landingUrl) {
      throw new ApiError("Affiliate landing URL required", 400);
    }

    if (!title || !description || !type || !payoutFormula) {
      throw new ApiError("Missing required fields", 400);
    }

    const db = await getDb();

    const result = await db.collection("campaigns").insertOne({
      advertiserId: advertiser._id,
      title,
      description,
      type,
      payoutFormula,
      landingUrl,
      status: "DRAFT",
      createdAt: new Date(),
    });

    await logAudit({
      actorId: advertiser._id.toString(),
      action: "CREATE_CAMPAIGN",
      entityType: "CAMPAIGN",
      entityId: result.insertedId.toString(),
      metadata: { type, payoutFormula },
    });

    return NextResponse.redirect(new URL("/advertiser/campaigns", req.url));
  } catch (err) {
    return handleApiError(err);
  }
}
