import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { EVENT_CONFIG } from "@/config/event";
import { ghsToPesewas, normalizeGhanaPhone } from "@/lib/format";
import { generateOrderReference } from "@/lib/tickets";
import {
  initializePaystackTransaction,
  isPaystackConfigured,
} from "@/lib/paystack";

export const dynamic = "force-dynamic";

const initializeSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name.").max(120),
  email: z.string().trim().email("Please enter a valid email address.").max(160),
  phone: z.string().trim().min(9, "Please enter a valid Ghana phone number.").max(25),
  items: z
    .array(
      z.object({
        tierId: z.string().trim().min(1),
        quantity: z
          .number()
          .int()
          .min(1)
          .max(EVENT_CONFIG.maxTicketsPerTier, `Max ${EVENT_CONFIG.maxTicketsPerTier} per tier.`),
      })
    )
    .min(1, "Select at least one ticket."),
});

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const parsed = initializeSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid checkout details.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const { fullName, email, phone, items } = parsed.data;
    const normalizedPhone = normalizeGhanaPhone(phone);
    if (!normalizedPhone) {
      return NextResponse.json(
        {
          error:
            "Please enter a valid Ghana mobile number (e.g. +233 24 123 4567 or 0241234567).",
        },
        { status: 400 }
      );
    }

    // Deduplicate tier selections
    const aggregated = new Map<string, number>();
    for (const item of items) {
      aggregated.set(item.tierId, (aggregated.get(item.tierId) ?? 0) + item.quantity);
    }

    let totalTickets = 0;
    for (const qty of aggregated.values()) {
      if (qty > EVENT_CONFIG.maxTicketsPerTier) {
        return NextResponse.json(
          { error: `Maximum ${EVENT_CONFIG.maxTicketsPerTier} tickets allowed per tier.` },
          { status: 400 }
        );
      }
      totalTickets += qty;
    }

    if (totalTickets > EVENT_CONFIG.maxTicketsPerOrder) {
      return NextResponse.json(
        { error: `Maximum ${EVENT_CONFIG.maxTicketsPerOrder} tickets allowed per order.` },
        { status: 400 }
      );
    }

    if (!isPaystackConfigured()) {
      return NextResponse.json(
        {
          error:
            "Paystack test keys are not configured yet. Add PAYSTACK_SECRET_KEY and NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY to .env.local to process live/test MoMo and Card payments.",
          code: "PAYSTACK_NOT_CONFIGURED",
        },
        { status: 503 }
      );
    }

    // Recompute prices & validate live inventory strictly server-side
    const tierIds = Array.from(aggregated.keys());
    const dbTiers = await prisma.ticketTier.findMany({
      where: { id: { in: tierIds } },
    });

    if (dbTiers.length !== tierIds.length) {
      return NextResponse.json(
        { error: "One or more selected ticket tiers are invalid." },
        { status: 400 }
      );
    }

    const tierMap = new Map(dbTiers.map((t) => [t.id, t]));
    let totalAmountGhs = 0;
    const orderItemsData: Array<{
      tierId: string;
      tierName: string;
      unitPriceGhs: number;
      quantity: number;
    }> = [];

    for (const [tierId, quantity] of aggregated.entries()) {
      const tier = tierMap.get(tierId);
      if (!tier) {
        return NextResponse.json({ error: "Invalid ticket tier." }, { status: 400 });
      }
      if (tier.remainingSlots <= 0) {
        return NextResponse.json(
          { error: `${tier.name} is SOLD OUT.` },
          { status: 409 }
        );
      }
      if (tier.remainingSlots < quantity) {
        return NextResponse.json(
          {
            error: `Only ${tier.remainingSlots} ${tier.name} slot${tier.remainingSlots === 1 ? "" : "s"} remaining.`,
          },
          { status: 409 }
        );
      }
      totalAmountGhs += tier.priceGhs * quantity;
      orderItemsData.push({
        tierId: tier.id,
        tierName: tier.name,
        unitPriceGhs: tier.priceGhs,
        quantity,
      });
    }

    const totalAmountPesewas = ghsToPesewas(totalAmountGhs);
    const reference = generateOrderReference();

    const origin =
      process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
      req.headers.get("origin") ||
      "http://localhost:3000";
    const callbackUrl = `${origin}/ticket/${encodeURIComponent(reference)}`;

    // Create pending order before calling Paystack
    const order = await prisma.order.create({
      data: {
        reference,
        fullName,
        email: email.toLowerCase(),
        phone: normalizedPhone,
        status: "pending",
        totalAmountGhs,
        totalAmountPesewas,
        currency: EVENT_CONFIG.currency,
        items: {
          create: orderItemsData,
        },
      },
      include: { items: true },
    });

    try {
      const paystackInit = await initializePaystackTransaction({
        email: order.email,
        amountPesewas: totalAmountPesewas,
        reference: order.reference,
        currency: EVENT_CONFIG.currency,
        callbackUrl,
        channels: ["mobile_money", "card"],
        metadata: {
          order_id: order.id,
          event: EVENT_CONFIG.name,
          full_name: order.fullName,
          phone: order.phone,
          items: orderItemsData.map((i) => ({
            tier: i.tierName,
            qty: i.quantity,
            unit_ghs: i.unitPriceGhs,
          })),
          custom_fields: [
            {
              display_name: "Attendee Name",
              variable_name: "attendee_name",
              value: order.fullName,
            },
            {
              display_name: "Ghana Phone",
              variable_name: "phone",
              value: order.phone,
            },
            {
              display_name: "Tickets",
              variable_name: "tickets",
              value: orderItemsData
                .map((i) => `${i.quantity}x ${i.tierName}`)
                .join(", "),
            },
          ],
        },
      });

      await prisma.order.update({
        where: { id: order.id },
        data: { paystackAccessCode: paystackInit.access_code },
      });

      return NextResponse.json({
        reference: order.reference,
        accessCode: paystackInit.access_code,
        authorizationUrl: paystackInit.authorization_url,
        totalAmountGhs,
        totalAmountPesewas,
        currency: EVENT_CONFIG.currency,
        callbackUrl,
      });
    } catch (paystackError) {
      await prisma.order.update({
        where: { id: order.id },
        data: { status: "failed" },
      });
      throw paystackError;
    }
  } catch (error) {
    console.error("[api/paystack/initialize] Error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to start payment.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
