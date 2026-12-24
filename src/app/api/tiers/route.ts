import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parsePerks } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const tiers = await prisma.ticketTier.findMany({
      orderBy: { sortOrder: "asc" },
    });

    return NextResponse.json({
      tiers: tiers.map((tier) => ({
        id: tier.id,
        slug: tier.slug,
        name: tier.name,
        description: tier.description,
        perks: parsePerks(tier.perks),
        priceGhs: tier.priceGhs,
        totalSlots: tier.totalSlots,
        remainingSlots: tier.remainingSlots,
        soldOut: tier.remainingSlots <= 0,
        badge: tier.badge,
        accentColor: tier.accentColor,
        sortOrder: tier.sortOrder,
      })),
    });
  } catch (error) {
    console.error("[api/tiers] Failed to fetch tiers:", error);
    return NextResponse.json(
      { error: "Unable to load ticket inventory right now." },
      { status: 500 }
    );
  }
}
