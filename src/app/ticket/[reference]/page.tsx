import { prisma } from "@/lib/prisma";
import { TicketPassClient } from "@/components/TicketPassClient";
import type { OrderDTO } from "@/types/ticketing";

export const dynamic = "force-dynamic";

export default async function TicketPage({
  params,
}: {
  params: Promise<{ reference: string }>;
}) {
  const { reference } = await params;
  const decodedRef = decodeURIComponent(reference);

  let initialOrder: OrderDTO | null = null;
  try {
    const order = await prisma.order.findUnique({
      where: { reference: decodedRef },
      include: {
        items: true,
        tickets: { orderBy: { createdAt: "asc" } },
      },
    });

    if (order) {
      initialOrder = {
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
      };
    }
  } catch (err) {
    console.error("[ticket page] Error loading order:", err);
  }

  return (
    <main className="min-h-screen bg-[#050507] text-[#f4f4f6]">
      <TicketPassClient reference={decodedRef} initialOrder={initialOrder} />
    </main>
  );
}
