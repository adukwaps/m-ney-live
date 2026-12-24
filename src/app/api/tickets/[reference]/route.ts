import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ reference: string }> }
) {
  const { reference } = await context.params;
  if (!reference) {
    return NextResponse.json({ error: "Missing order reference." }, { status: 400 });
  }

  try {
    const order = await prisma.order.findUnique({
      where: { reference: decodeURIComponent(reference) },
      include: {
        items: true,
        tickets: {
          orderBy: { createdAt: "asc" },
        },
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    return NextResponse.json({
      order: {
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
        items: order.items.map((item) => ({
          tierId: item.tierId,
          tierName: item.tierName,
          unitPriceGhs: item.unitPriceGhs,
          quantity: item.quantity,
        })),
        tickets:
          order.status === "paid"
            ? order.tickets.map((t) => ({
                id: t.id,
                ticketCode: t.ticketCode,
                tierId: t.tierId,
                tierName: t.tierName,
                attendeeName: t.attendeeName,
                qrDataUrl: t.qrDataUrl,
                checkedIn: t.checkedIn,
                checkedInAt: t.checkedInAt?.toISOString() ?? null,
              }))
            : [],
      },
    });
  } catch (error) {
    console.error("[api/tickets/[reference]] Error:", error);
    return NextResponse.json(
      { error: "Unable to retrieve ticket order." },
      { status: 500 }
    );
  }
}
