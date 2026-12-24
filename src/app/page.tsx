import { MapPin, Calendar, ArrowDown, ShieldCheck, Zap } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { parsePerks } from "@/lib/format";
import { EVENT_ASSETS, EVENT_CONFIG } from "@/config/event";
import type { TierDTO } from "@/types/ticketing";
import { Navbar } from "@/components/Navbar";
import { CountdownTimer } from "@/components/CountdownTimer";
import { MarqueeBanner } from "@/components/MarqueeBanner";
import { TicketingSection } from "@/components/TicketingSection";
import { ArtistSpotlight } from "@/components/ArtistSpotlight";
import { VenueSection } from "@/components/VenueSection";
import { FaqAccordion } from "@/components/FaqAccordion";
import { Footer } from "@/components/Footer";

export const dynamic = "force-dynamic";

async function loadTiers(): Promise<TierDTO[]> {
  try {
    const tiers = await prisma.ticketTier.findMany({
      orderBy: { sortOrder: "asc" },
    });

    return tiers.map((tier) => ({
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
    }));
  } catch (err) {
    console.error("[home] Could not query ticket tiers:", err);
    return [];
  }
}

export default async function HomePage() {
  const initialTiers = await loadTiers();

  return (
    <main id="top" className="min-h-screen bg-[#050507] text-[#f4f4f6]">
      <Navbar />

      {/* ================================================================
          FULL-SCREEN Y2K HERO
         ================================================================ */}
      <section className="relative flex min-h-screen items-center overflow-hidden pt-20">
        {/* Background Asake Portrait + Deep Cobalt Atmospheric Vignette */}
        <div className="pointer-events-none absolute inset-0">
          <img
            src={EVENT_ASSETS.asakeHero}
            alt="Asake headlining M$NEY Live in Accra"
            className="h-full w-full object-cover object-[center_20%] opacity-80 sm:object-[68%_18%]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#050507] via-[#050507]/72 to-[#050507]/25" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050507] via-transparent to-[#050507]/65" />
          {/* Subtle grid lines */}
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)",
              backgroundSize: "64px 64px",
            }}
          />
        </div>

        {/* Corner Registration Marks */}
        <div className="pointer-events-none hidden lg:block">
          <span className="absolute left-6 top-24 font-mono text-[10px] tracking-[0.26em] text-zinc-400">
            [+] ACC // 5.5913°N 0.1670°W
          </span>
          <span className="absolute right-6 top-24 font-mono text-[10px] tracking-[0.26em] text-[#ccff00]">
            TRANSMISSION 2026.12.29 [+]
          </span>
        </div>

        {/* Hero Foreground Content */}
        <div className="relative mx-auto w-full max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            {/* Live Event Pill */}
            <div className="mb-5 inline-flex flex-wrap items-center gap-2 border border-[#ccff00]/60 bg-[#050507]/80 px-3.5 py-1.5 backdrop-blur-md">
              <Zap className="h-3.5 w-3.5 text-[#ccff00]" />
              <span className="font-mono text-[11px] font-bold tracking-[0.24em] text-[#ccff00]">
                {EVENT_CONFIG.subtitle.toUpperCase()}
              </span>
              <span className="text-zinc-600">//</span>
              <span className="font-mono text-[11px] tracking-[0.2em] text-white">
                HEADLINED BY {EVENT_CONFIG.headliner.toUpperCase()}
              </span>
            </div>

            {/* Display Headline */}
            <h1 className="font-[var(--font-display)] text-4xl font-black uppercase leading-[0.94] tracking-tight sm:text-6xl lg:text-7xl xl:text-[5.25rem]">
              <span className="block text-chrome">M$NEY</span>
              <span className="mt-1 block text-white">LIVE IN</span>
              <span className="mt-1 block text-chrome-acid">ACCRA</span>
            </h1>

            {/* Date & Venue Badge */}
            <div className="mt-6 flex flex-wrap items-center gap-3 font-mono text-xs text-zinc-200 sm:text-sm">
              <span className="inline-flex items-center gap-2 border border-white/25 bg-[#090a0f]/85 px-3.5 py-2 backdrop-blur-md">
                <Calendar className="h-4 w-4 text-[#ccff00]" />
                {EVENT_CONFIG.dateDisplay} &bull; {EVENT_CONFIG.timeDisplay}
              </span>
              <span className="inline-flex items-center gap-2 border border-white/25 bg-[#090a0f]/85 px-3.5 py-2 backdrop-blur-md">
                <MapPin className="h-4 w-4 text-[#3b82f6]" />
                {EVENT_CONFIG.venue.name}, Accra
              </span>
            </div>

            {/* Countdown Timer */}
            <div className="mt-8">
              <CountdownTimer targetIso={EVENT_CONFIG.dateIso} />
            </div>

            {/* Action Buttons */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#tickets"
                className="clip-y2k inline-flex items-center gap-2.5 bg-[#ccff00] px-7 py-4 font-mono text-xs font-bold tracking-[0.22em] text-[#050507] transition-all hover:bg-white hover:shadow-[0_0_32px_rgba(204,255,0,0.45)] sm:text-sm"
              >
                GET TICKETS — FROM GHS 100
                <ArrowDown className="h-4 w-4" />
              </a>
              <a
                href="#venue"
                className="inline-flex items-center gap-2 border border-white/30 bg-black/60 px-6 py-4 font-mono text-xs font-bold tracking-[0.2em] text-white backdrop-blur-md transition-colors hover:border-[#ccff00] hover:text-[#ccff00]"
              >
                VENUE &amp; INFO
              </a>
            </div>

            {/* Trust Badges */}
            <div className="mt-6 flex flex-wrap items-center gap-4 font-mono text-[10px] tracking-[0.2em] text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[#ccff00]" />
                PAYSTACK VERIFIED
              </span>
              <span>MTN MOMO / TELECEL / AIRTELTIGO</span>
              <span>INSTANT QR TICKET</span>
            </div>
          </div>
        </div>
      </section>

      {/* Kinetic Marquee Divider */}
      <MarqueeBanner text={EVENT_CONFIG.marqueeText} variant="acid" />

      {/* Ticket Tiers & Live Checkout Section */}
      {initialTiers.length > 0 ? (
        <TicketingSection initialTiers={initialTiers} />
      ) : (
        <section
          id="tickets"
          className="border-b border-white/10 bg-[#050507] py-20 text-center"
        >
          <div className="mx-auto max-w-xl border border-[#ccff00]/40 bg-[#0c0c10] p-8">
            <p className="font-mono text-xs tracking-[0.22em] text-[#ccff00]">
              DATABASE SETUP REQUIRED
            </p>
            <p className="mt-3 text-sm text-zinc-300">
              Run <code className="bg-black px-2 py-0.5 font-mono text-[#ccff00]">npm run db:setup</code> to initialize and seed the four ticket tiers.
            </p>
          </div>
        </section>
      )}

      {/* Secondary Marquee */}
      <MarqueeBanner
        text="EARLY BIRD GHS 100 /// REGULAR GHS 150 /// VIP GHS 300 /// DIAMOND GHS 900 /// "
        variant="obsidian"
        reverse
      />

      {/* Headliner Editorial Spotlight */}
      <ArtistSpotlight />

      {/* Venue & Directions Section */}
      <VenueSection />

      {/* FAQ / Event Rules Accordion */}
      <FaqAccordion />

      {/* Footer */}
      <Footer />
    </main>
  );
}
