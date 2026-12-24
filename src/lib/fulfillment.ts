import { prisma } from "@/lib/prisma";
import {
  generateQrDataUrl,
  generateTicketCode,
  signTicketCode,
} from "@/lib/tickets";
import { sendTicketConfirmationEmail } from "@/lib/email";
import type { PaystackVerifyData } from "@/lib/paystack";

export async function fulfillPaidOrder(
  reference: string,
  paystackData: PaystackVerifyData
) {
  const existing = await prisma.order.findUnique({
    where: { reference },
    include: { items: true, tickets: true },
  });

  if (!existing) {
    throw new Error(`Order not found for reference ${reference}`);
  }

  // Strictly validate amount & currency from Paystack against server DB order
  if (paystackData.status !== "success") {
    throw new Error(`Payment not successful (status: ${paystackData.status})`);
  }

  if (paystackData.currency && paystackData.currency.toUpperCase() !== existing.currency.toUpperCase()) {
    throw new Error(
      `Currency mismatch: expected ${existing.currency}, got ${paystackData.currency}`
    );
  }

  if (Number(paystackData.amount) !== existing.totalAmountPesewas) {
    throw new Error(
      `Amount mismatch: expected ${existing.totalAmountPesewas} pesewas, got ${paystackData.amount}`
    );
  }

  // Fast idempotent return if already fulfilled
  if (existing.status === "paid" && existing.tickets.length > 0) {
    return existing;
  }

  // Pre-generate cryptographic ticket codes & QR PNGs outside DB write lock
  const pendingTicketPayloads: Array<{
    ticketCode: string;
    qrPayload: string;
    qrDataUrl: string;
    tierId: string;
    tierName: string;
    attendeeName: string;
    attendeeEmail: string;
    attendeePhone: string;
  }> = [];

  for (const item of existing.items) {
    for (let i = 0; i < item.quantity; i++) {
      const ticketCode = generateTicketCode();
      const qrPayload = signTicketCode(ticketCode);
      const qrDataUrl = await generateQrDataUrl(qrPayload);
      pendingTicketPayloads.push({
        ticketCode,
        qrPayload,
        qrDataUrl,
        tierId: item.tierId,
        tierName: item.tierName,
        attendeeName: existing.fullName,
        attendeeEmail: existing.email,
        attendeePhone: existing.phone,
      });
    }
  }

  const fulfilledOrder = await prisma.$transaction(async (tx) => {
    // Atomic claim: prevents double-decrement & duplicate ticket issuance when
    // webhook and browser callback arrive simultaneously.
    const claimed = await tx.order.updateMany({
      where: {
        id: existing.id,
        status: { not: "paid" },
      },
      data: {
        status: "paid",
        paystackTransactionId: paystackData.id ? String(paystackData.id) : null,
        paymentChannel: paystackData.channel ?? null,
        paidAt: paystackData.paid_at ? new Date(paystackData.paid_at) : new Date(),
      },
    });

    if (claimed.count === 0) {
      return tx.order.findUniqueOrThrow({
        where: { id: existing.id },
        include: { items: true, tickets: true },
      });
    }

    // Decrement remaining slots atomically per tier
    for (const item of existing.items) {
      const updated = await tx.ticketTier.updateMany({
        where: {
          id: item.tierId,
          remainingSlots: { gte: item.quantity },
        },
        data: {
          remainingSlots: { decrement: item.quantity },
        },
      });

      if (updated.count === 0) {
        // Payment already cleared at Paystack after slots depleted concurrently.
        // Clamp to 0 and log for operations team attention.
        await tx.ticketTier.update({
          where: { id: item.tierId },
          data: { remainingSlots: 0 },
        });
        console.warn(
          `[inventory] Late payment for order ${existing.reference} on tier ${item.tierId} (${item.quantity} slots). Clamped remainingSlots to 0.`
        );
      }
    }

    // Persist generated QR tickets
    for (const t of pendingTicketPayloads) {
      await tx.ticket.create({
        data: {
          ...t,
          orderId: existing.id,
        },
      });
    }

    return tx.order.findUniqueOrThrow({
      where: { id: existing.id },
      include: { items: true, tickets: true },
    });
  });

  // Dispatch confirmation email once (idempotent via emailSent flag)
  if (!fulfilledOrder.emailSent) {
    const emailClaim = await prisma.order.updateMany({
      where: { id: fulfilledOrder.id, emailSent: false },
      data: { emailSent: true, emailSentAt: new Date() },
    });

    if (emailClaim.count === 1) {
      const baseUrl =
        process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") || "http://localhost:3000";
      try {
        const result = await sendTicketConfirmationEmail({
          reference: fulfilledOrder.reference,
          fullName: fulfilledOrder.fullName,
          email: fulfilledOrder.email,
          phone: fulfilledOrder.phone,
          totalAmountGhs: fulfilledOrder.totalAmountGhs,
          paymentChannel: fulfilledOrder.paymentChannel,
          ticketUrl: `${baseUrl}/ticket/${fulfilledOrder.reference}`,
          tickets: fulfilledOrder.tickets.map((t) => ({
            ticketCode: t.ticketCode,
            tierName: t.tierName,
            attendeeName: t.attendeeName,
            qrDataUrl: t.qrDataUrl,
          })),
        });
        if (!result.sent) {
          // Reset flag if no provider configured so a later retry works once configured
          await prisma.order.update({
            where: { id: fulfilledOrder.id },
            data: { emailSent: false, emailSentAt: null },
          });
        }
      } catch (emailErr) {
        console.error(
          `[email] Failed to send confirmation email for ${fulfilledOrder.reference}:`,
          emailErr
        );
        await prisma.order.update({
          where: { id: fulfilledOrder.id },
          data: { emailSent: false, emailSentAt: null },
        });
      }
    }
  }

  return fulfilledOrder;
}
