import { NextRequest, NextResponse } from "next/server";
import { verifyPaystackWebhookSignature, type PaystackVerifyData } from "@/lib/paystack";
import { fulfillPaidOrder } from "@/lib/fulfillment";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-paystack-signature");

  if (!verifyPaystackWebhookSignature(rawBody, signature)) {
    return NextResponse.json(
      { error: "Invalid Paystack webhook signature." },
      { status: 401 }
    );
  }

  let event: {
    event?: string;
    data?: PaystackVerifyData;
  };

  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (event.event === "charge.success" && event.data?.reference) {
    try {
      await fulfillPaidOrder(event.data.reference, event.data);
    } catch (error) {
      console.error("[api/paystack/webhook] Fulfillment error:", error);
      // Return 500 so Paystack retries the webhook
      return NextResponse.json(
        { error: "Failed to process paid order." },
        { status: 500 }
      );
    }
  }

  return NextResponse.json({ received: true });
}
