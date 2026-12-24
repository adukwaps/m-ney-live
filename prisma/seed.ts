import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const TIERS = [
  {
    id: "early-bird",
    slug: "early-bird",
    name: "Early Bird",
    description: "Limited first-wave entry to the main floor rave. Move fast before the clock runs out.",
    perks: JSON.stringify([
      "General Admission standing floor",
      "Full night live rave & DJ warm-up",
      "Access to food & bar villages",
      "Encrypted QR digital pass",
    ]),
    priceGhs: 100,
    totalSlots: 100,
    remainingSlots: 100,
    badge: "WAVE 01 // LIMITED",
    accentColor: "#CCFF00",
    sortOrder: 1,
  },
  {
    id: "regular",
    slug: "regular",
    name: "Regular",
    description: "Standard access to the El Wak Sports Stadium main arena. Pure high-energy production.",
    perks: JSON.stringify([
      "Main stadium arena entry",
      "Full Asake live headliner set",
      "Access to main bars & merch drops",
      "Encrypted QR digital pass",
    ]),
    priceGhs: 150,
    totalSlots: 2500,
    remainingSlots: 2500,
    badge: "MAIN ARENA",
    accentColor: "#C8D1DC",
    sortOrder: 2,
  },
  {
    id: "vip",
    slug: "vip",
    name: "VIP",
    description: "Elevated viewing zone near the stage with express gate check-in and dedicated bar lanes.",
    perks: JSON.stringify([
      "Dedicated VIP fast-track gate",
      "Elevated prime stage viewing zone",
      "Priority VIP bars & lounges",
      "Exclusive Y2K wristband & pass",
    ]),
    priceGhs: 300,
    totalSlots: 1500,
    remainingSlots: 1500,
    badge: "FAST TRACK",
    accentColor: "#3B82F6",
    sortOrder: 3,
  },
  {
    id: "diamond",
    slug: "diamond",
    name: "Diamond",
    description: "Front-of-house luxury pit & lounge access with concierge host and ultra-limited capacity.",
    perks: JSON.stringify([
      "Front-row Diamond pit & sky lounge",
      "Private stadium entrance & valet lane",
      "Dedicated table host & bottle service menu",
      "Limited-edition M$NEY chrome laminate",
    ]),
    priceGhs: 900,
    totalSlots: 300,
    remainingSlots: 300,
    badge: "ALL-ACCESS // ULTRA",
    accentColor: "#F4F7FB",
    sortOrder: 4,
  },
];

async function main() {
  for (const tier of TIERS) {
    await prisma.ticketTier.upsert({
      where: { id: tier.id },
      update: {
        name: tier.name,
        description: tier.description,
        perks: tier.perks,
        priceGhs: tier.priceGhs,
        totalSlots: tier.totalSlots,
        badge: tier.badge,
        accentColor: tier.accentColor,
        sortOrder: tier.sortOrder,
      },
      create: tier,
    });
  }

  console.log(`Seeded ${TIERS.length} ticket tiers for M$NEY Live in Accra.`);
}

main()
  .catch((error) => {
    console.error("Failed to seed database:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
