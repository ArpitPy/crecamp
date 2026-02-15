import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db/mongo";

export async function GET(
  req: Request,
  context: {
    params: Promise<{ campaignId: string; creatorId: string }>;
  }
) {
  // ✅ IMPORTANT: await params
  const { campaignId, creatorId } = await context.params;

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "UNKNOWN";

  const userAgent = req.headers.get("user-agent") ?? "UNKNOWN";

  const db = await getDb();

  const campaignObjectId = new ObjectId(campaignId);
  const creatorObjectId = new ObjectId(creatorId);

  // 1️⃣ Validate campaign
  const campaign = await db.collection("campaigns").findOne({
    _id: campaignObjectId,
    type: "AFFILIATE",
    status: "ACTIVE",
  });

  if (!campaign) {
    return NextResponse.redirect(new URL("/404", req.url));
  }

  // 2️⃣ Check advertiser wallet
  const wallet = await db.collection("wallets").findOne({
    userId: campaign.advertiserId,
  });

  if (!wallet || wallet.balance <= 0) {
    return NextResponse.redirect(campaign.landingUrl);
  }

  // 3️⃣ Enforce 1 click / IP / 24h
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const duplicate = await db.collection("affiliate_clicks").findOne({
    campaignId: campaignObjectId,
    creatorId: creatorObjectId,
    ip,
    createdAt: { $gte: since },
  });

  if (!duplicate) {
    await db.collection("affiliate_clicks").insertOne({
      campaignId: campaignObjectId,
      creatorId: creatorObjectId,
      ip,
      userAgent,
      createdAt: new Date(),
    });
  }

  // 4️⃣ Redirect to landing page (SAFE)
  if (!campaign.landingUrl || typeof campaign.landingUrl !== "string") {
    // Fallback: do not crash public endpoint
    return NextResponse.json(
      { error: "Affiliate landing URL not configured" },
      { status: 500 }
    );
  }

  let redirectUrl: URL;
  try {
    redirectUrl = new URL(campaign.landingUrl);
  } catch {
    return NextResponse.json(
      { error: "Invalid affiliate landing URL" },
      { status: 500 }
    );
  }

  return NextResponse.redirect(redirectUrl);
}
