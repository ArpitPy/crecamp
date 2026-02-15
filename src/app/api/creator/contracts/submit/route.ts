import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { requireRole } from "@/lib/auth/requireRole";
import { getDb } from "@/lib/db/mongo";
import { ApiError } from "@/lib/errors/apiError";
import { handleApiError } from "@/lib/errors/errorHandler";
import { assertContractState } from "@/lib/contracts/guards";
import { rateLimit } from "@/lib/security/rateLimiter";
import { RATE_LIMITS } from "@/lib/security/rateLimits";
import { requireVerified } from "@/lib/auth/requireVerifiedUser"

export async function POST(req: Request) {
  try {
    const creator = await requireRole("CREATOR");
    requireVerified(creator)
    const { contractId, submissionLink } = await req.json();

    if (!contractId || !submissionLink) {
      throw new ApiError("Missing fields", 400);
    }

    rateLimit(`submit:${creator._id}`, RATE_LIMITS.SUBMIT);

    const db = await getDb();
    const contract = await db.collection("contracts").findOne({
      _id: new ObjectId(contractId),
      creatorId: creator._id,
    });

    if (!contract) throw new ApiError("Contract not found", 404);

    assertContractState(contract.state, ["ACTIVE_FUNDED"]);

    await db.collection("contracts").updateOne(
      { _id: contract._id },
      {
        $set: {
          submissionLink,
          state: "SUBMITTED",
          updatedAt: new Date(),
        },
      }
    );

    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err);
  }
}
