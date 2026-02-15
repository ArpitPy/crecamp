import crypto from "crypto";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db/mongo";
import { ObjectId } from "mongodb";
import { getOrCreateWallet } from "@/lib/wallet/getWallet";
import { createTransaction } from "@/lib/wallet/transactions";

export async function POST(req: Request) {
  const body = await req.text();
  const signature = req.headers.get("x-razorpay-signature")!;

  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET!)
    .update(body)
    .digest("hex");

  if (signature !== expected) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const event = JSON.parse(body);

  if (event.event !== "payment.captured") {
    return NextResponse.json({ received: true });
  }

  // 3️⃣ Event ID guard (ADD HERE 👇)
  const eventId = event.payload.payment.entity.id;

  const db = await getDb();

  const alreadyProcessed = await db
    .collection("processed_events")
    .findOne({ eventId });

  if (alreadyProcessed) {
    return NextResponse.json({ received: true });
  }

  await db.collection("processed_events").insertOne({
    eventId,
    createdAt: new Date(),
  });

  const orderId = event.payload.payment.entity.order_id;

  const intent = await db.collection("payment_intents").findOne({ orderId });

  if (!intent || intent.status === "COMPLETED") {
    return NextResponse.json({ received: true });
  }

  const wallet = await getOrCreateWallet(intent.advertiserId);

  // credit advertiser wallet
  await db.collection("wallets").updateOne(
    { _id: wallet._id },
    {
      $inc: {
        balance: intent.amount,
        lockedBalance: intent.amount,
      },
      $set: { updatedAt: new Date() },
    }
  );

  await createTransaction({
    walletId: wallet._id,
    type: "CREDIT",
    amount: intent.amount,
    reason: "ADVERTISER_FUNDING",
    referenceId: orderId,
  });

  // lock funds per contract + activate
  await db.collection("contracts").updateMany(
    { _id: { $in: intent.contractIds } },
    {
      $set: {
        state: "ACTIVE_FUNDED",
        updatedAt: new Date(),
      },
    }
  );

  await db
    .collection("payment_intents")
    .updateOne({ _id: intent._id }, { $set: { status: "COMPLETED" } });

  return NextResponse.json({ success: true });
}
