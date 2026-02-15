import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { requireRole } from "@/lib/auth/requireRole";
import { getDb } from "@/lib/db/mongo";
import { razorpay } from "@/lib/payments/razorpay";
import { ApiError } from "@/lib/errors/apiError";
import { handleApiError } from "@/lib/errors/errorHandler";
import { requireVerified } from "@/lib/auth/requireVerifiedUser";

export async function POST(req: Request) {
  try {
    const advertiser = await requireRole("ADVERTISER");

    requireVerified(advertiser);

    const { contractIds } = await req.json();

    if (!Array.isArray(contractIds) || contractIds.length === 0) {
      throw new ApiError("No contracts provided", 400);
    }

    const db = await getDb();
    const contracts = await db
      .collection("contracts")
      .find({
        _id: { $in: contractIds.map((id) => new ObjectId(id)) },
        advertiserId: advertiser._id,
        state: "APPROVED_UNFUNDED",
      })
      .toArray();

    if (contracts.length !== contractIds.length) {
      throw new ApiError("Invalid or already funded contracts", 400);
    }

    const totalAmount = contracts.reduce(
      (sum, c) => sum + c.calculatedPayout,
      0
    );

    const order = await razorpay.orders.create({
      amount: totalAmount * 100, // paise
      currency: "INR",
      receipt: `bill_${Date.now()}`,
    });

    await db.collection("payment_intents").insertOne({
      orderId: order.id,
      advertiserId: advertiser._id,
      contractIds: contracts.map((c) => c._id),
      amount: totalAmount,
      status: "CREATED",
      createdAt: new Date(),
    });

    return NextResponse.json({
      orderId: order.id,
      amount: totalAmount,
      currency: "INR",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
