import { NextRequest, NextResponse } from "next/server";
import { verifyPaystackTransaction } from "@/lib/paystack";
import { fulfillPaidOrder } from "@/lib/fulfillment";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const reference = req.nextUrl.searchParams.get("reference")?.trim();

  if (!reference) {
    return NextResponse.json(
      { error: "Missing transaction reference." },
      { status: 400 }
    );
  }

  try {
    const existing = await prisma.order.findUnique({
      where: { reference },
      include: { items: true, tickets: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Order not found." },
        { status: 404 }
      );
    }

    // Already verified & fulfilled (e.g. via webhook)
    if (existing.status === "paid" && existing.tickets.length > 0) {
      return NextResponse.json({
        verified: true,
        status: "paid",
        order: serializeOrder(existing),
      });
    }

    const paystackData = await verifyPaystackTransaction(reference);

    if (paystackData.status !== "success") {
      if (paystackData.status === "failed" || paystackData.status === "abandoned") {
        await prisma.order.update({
          where: { id: existing.id },
          data: { status: "failed" },
        });
      }
      return NextResponse.json(
        {
          verified: false,
          status: paystackData.status,
          error: `Payment status is "${paystackData.status}". No tickets were issued.`,
        },
        { status: 402 }
      );
    }

    const fulfilled = await fulfillPaidOrder(reference, paystackData);

    return NextResponse.json({
      verified: true,
      status: "paid",
      order: serializeOrder(fulfilled),
    });
  } catch (error) {
    console.error("[api/paystack/verify] Error:", error);
    const message =
      error instanceof Error ? error.message : "Payment verification failed.";
    return NextResponse.json({ verified: false, error: message }, { status: 500 });
  }
}

function serializeOrder(order: {
  reference: string;
  fullName: string;
  email: string;
  phone: string;
  status: string;
  totalAmountGhs: number;
  currency: string;
  paymentChannel: string | null;
  emailSent: boolean;
  paidAt: Date | null;
  items: Array<{
    tierId: string;
    tierName: string;
    unitPriceGhs: number;
    quantity: number;
  }>;
  tickets: Array<{
    id: string;
    ticketCode: string;
    tierId: string;
    tierName: string;
    attendeeName: string;
    qrDataUrl: string;
    checkedIn: boolean;
    checkedInAt: Date | null;
  }>;
}) {
  return {
    reference: order.reference,
    fullName: order.fullName,
    email: order.email,
    phone: order.phone,
    status: order.status,
    totalAmountGhs: order.totalAmountGhs,
    currency: order.currency,
    paymentChannel: order.paymentChannel,
    emailSent: order.emailSent,
    paidAt: order.paidAt?.toISOString() ?? null,
    items: order.items,
    tickets: order.tickets.map((t) => ({
      id: t.id,
      ticketCode: t.ticketCode,
      tierId: t.tierId,
      tierName: t.tierName,
      attendeeName: t.attendeeName,
      qrDataUrl: t.qrDataUrl,
      checkedIn: t.checkedIn,
      checkedInAt: t.checkedInAt?.toISOString() ?? null,
    })),
  };
}
