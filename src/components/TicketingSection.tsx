"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Minus,
  Plus,
  Check,
  RefreshCw,
  ShoppingBag,
  ArrowRight,
  Lock,
} from "lucide-react";
import type { TierDTO } from "@/types/ticketing";
import { formatGhs } from "@/lib/format";
import { EVENT_CONFIG } from "@/config/event";
import { CheckoutModal } from "@/components/CheckoutModal";

interface TicketingSectionProps {
  initialTiers: TierDTO[];
}

export function TicketingSection({ initialTiers }: TicketingSectionProps) {
  const [tiers, setTiers] = useState<TierDTO[]>(initialTiers);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const refreshInventory = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/tiers", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { tiers?: TierDTO[] };
        if (Array.isArray(data.tiers)) {
          setTiers(data.tiers);
        }
      }
    } catch {
      // silently keep previous state on transient network glitch
    } finally {
      setRefreshing(false);
    }
  }, []);

  // Poll live inventory periodically while user views the page
  useEffect(() => {
    const id = window.setInterval(refreshInventory, 30000);
    return () => window.clearInterval(id);
  }, [refreshInventory]);

  function updateQuantity(tier: TierDTO, delta: number) {
    setQuantities((prev) => {
      const current = prev[tier.id] ?? 0;
      const maxAllowed = Math.min(
        tier.remainingSlots,
        EVENT_CONFIG.maxTicketsPerTier
      );
      const next = Math.max(0, Math.min(maxAllowed, current + delta));
      return { ...prev, [tier.id]: next };
    });
  }

  const totalCount = tiers.reduce(
    (sum, tier) => sum + (quantities[tier.id] ?? 0),
    0
  );
  const totalGhs = tiers.reduce(
    (sum, tier) => sum + (quantities[tier.id] ?? 0) * tier.priceGhs,
    0
  );

  const selectedSummary = tiers
    .filter((t) => (quantities[t.id] ?? 0) > 0)
    .map((t) => `${quantities[t.id]}× ${t.name}`)
    .join("  •  ");

  return (
    <section
      id="tickets"
      className="relative border-b border-white/10 bg-[#050507] py-20 sm:py-28"
    >
      {/* Ambient radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-24 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-[#2563eb]/15 blur-[130px]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-12 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-2 font-mono text-xs tracking-[0.26em] text-[#ccff00]">
              02 /// ACCESS PASSES &amp; INVENTORY
            </p>
            <h2 className="font-[var(--font-display)] text-3xl font-black uppercase tracking-tight sm:text-5xl">
              <span className="text-chrome">SELECT YOUR</span>{" "}
              <span className="text-[#ccff00]">PASS</span>
            </h2>
            <p className="mt-3 max-w-lg font-mono text-xs leading-relaxed tracking-wider text-zinc-400">
              Official encrypted QR passes. Pay in GHS via{" "}
              <span className="text-white">MTN MoMo</span>,{" "}
              <span className="text-white">Telecel Cash</span>,{" "}
              <span className="text-white">AirtelTigo Money</span>, or{" "}
              <span className="text-white">Card</span>.
            </p>
          </div>

          <button
            type="button"
            onClick={refreshInventory}
            className="inline-flex w-fit items-center gap-2 border border-white/20 bg-white/5 px-4 py-2 font-mono text-[11px] tracking-[0.18em] text-zinc-300 transition-colors hover:border-[#ccff00] hover:text-[#ccff00]"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${refreshing ? "animate-spin text-[#ccff00]" : ""}`}
            />
            LIVE SLOTS
          </button>
        </div>

        {/* 4 Ticket Tier Pass Cards */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
          {tiers.map((tier, index) => {
            const qty = quantities[tier.id] ?? 0;
            const soldOut = tier.soldOut || tier.remainingSlots <= 0;
            const pctLeft = Math.max(
              0,
              Math.min(100, Math.round((tier.remainingSlots / tier.totalSlots) * 100))
            );
            const isDiamond = tier.slug === "diamond";
            const isEarlyBird = tier.slug === "early-bird";
            const isVip = tier.slug === "vip";

            const borderAccent = qty > 0
              ? "border-[#ccff00] shadow-[0_0_32px_rgba(204,255,0,0.18)]"
              : isDiamond
              ? "border-white/40 hover:border-white/75"
              : isVip
              ? "border-[#3b82f6]/50 hover:border-[#3b82f6]"
              : isEarlyBird
              ? "border-[#ccff00]/45 hover:border-[#ccff00]"
              : "border-white/20 hover:border-white/45";

            return (
              <article
                key={tier.id}
                className={`group relative flex flex-col overflow-hidden border bg-[#0b0c11]/95 backdrop-blur-md transition-all duration-300 ${borderAccent} ${
                  soldOut ? "opacity-65 grayscale-[0.45]" : "hover:-translate-y-1"
                }`}
              >
                {/* Top Glossy Accent Ribbon */}
                <div
                  className={`h-1.5 w-full ${
                    isDiamond ? "diamond-shimmer" : ""
                  }`}
                  style={
                    isDiamond
                      ? undefined
                      : { backgroundColor: tier.accentColor }
                  }
                />

                {/* Sold Out Overlay Stamp */}
                {soldOut && (
                  <div className="pointer-events-none absolute right-4 top-10 z-20 rotate-12 border-2 border-red-500 bg-black/85 px-3 py-1 font-mono text-xs font-black tracking-[0.22em] text-red-400">
                    SOLD OUT
                  </div>
                )}

                {/* Upper Ticket Body */}
                <div className={`relative flex-1 p-5 sm:p-6 ${isDiamond ? "diamond-shimmer" : ""}`}>
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] tracking-[0.22em] text-zinc-400">
                      PASS 0{index + 1}
                    </span>
                    {tier.badge && (
                      <span
                        className="border px-2 py-0.5 font-mono text-[9px] font-bold tracking-[0.16em]"
                        style={{
                          borderColor: `${tier.accentColor}88`,
                          color: tier.accentColor,
                          backgroundColor: "rgba(5,5,7,0.7)",
                        }}
                      >
                        {tier.badge}
                      </span>
                    )}
                  </div>

                  <h3 className="font-[var(--font-display)] text-2xl font-black uppercase tracking-tight text-white">
                    {tier.name}
                  </h3>

                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="font-mono text-3xl font-bold tracking-tight text-chrome">
                      {formatGhs(tier.priceGhs)}
                    </span>
                    <span className="font-mono text-[10px] tracking-[0.18em] text-zinc-500">
                      / PASS
                    </span>
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-zinc-300">
                    {tier.description}
                  </p>

                  {/* Live Slot Bar */}
                  <div className="mt-5 border border-white/10 bg-[#050507]/80 p-3">
                    <div className="mb-1.5 flex items-center justify-between font-mono text-[10px]">
                      <span
                        className={
                          soldOut
                            ? "font-bold text-red-400"
                            : tier.remainingSlots <= 25
                            ? "font-bold text-[#ccff00]"
                            : "text-zinc-300"
                        }
                      >
                        {soldOut
                          ? "0 SLOTS LEFT"
                          : `${tier.remainingSlots.toLocaleString()} / ${tier.totalSlots.toLocaleString()} LEFT`}
                      </span>
                      <span className="text-zinc-500">{pctLeft}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden bg-white/10">
                      <div
                        className="h-full transition-all duration-500"
                        style={{
                          width: `${pctLeft}%`,
                          backgroundColor: soldOut ? "#ef4444" : tier.accentColor,
                        }}
                      />
                    </div>
                  </div>

                  {/* Perks List */}
                  <ul className="mt-5 space-y-2">
                    {tier.perks.map((perk) => (
                      <li
                        key={perk}
                        className="flex items-start gap-2 text-xs text-zinc-300"
                      >
                        <Check
                          className="mt-0.5 h-3.5 w-3.5 shrink-0"
                          style={{ color: tier.accentColor }}
                        />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Perforated Ticket Tear Line */}
                <div className="relative flex items-center">
                  <span className="h-5 w-2.5 rounded-r-full border-y border-r border-white/15 bg-[#050507]" />
                  <div className="flex-1 border-t border-dashed border-white/20" />
                  <span className="h-5 w-2.5 rounded-l-full border-y border-l border-white/15 bg-[#050507]" />
                </div>

                {/* Lower Stub: Selector & Barcode */}
                <div className="bg-[#08090d] px-5 pb-5 pt-4 sm:px-6">
                  {soldOut ? (
                    <button
                      type="button"
                      disabled
                      className="flex w-full cursor-not-allowed items-center justify-center gap-2 border border-red-500/40 bg-red-950/30 py-3 font-mono text-xs font-bold tracking-[0.2em] text-red-400"
                    >
                      <Lock className="h-3.5 w-3.5" />
                      SOLD OUT
                    </button>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => updateQuantity(tier, -1)}
                        disabled={qty === 0}
                        className="flex h-11 w-11 items-center justify-center border border-white/25 bg-[#050507] text-white transition-colors hover:border-[#ccff00] hover:text-[#ccff00] disabled:cursor-not-allowed disabled:opacity-30"
                        aria-label={`Remove one ${tier.name} ticket`}
                      >
                        <Minus className="h-4 w-4" />
                      </button>

                      <div className="flex-1 text-center font-mono">
                        <div className="text-lg font-bold tabular-nums text-white">
                          {qty}
                        </div>
                        <div className="text-[9px] tracking-[0.2em] text-zinc-500">
                          {qty > 0
                            ? formatGhs(qty * tier.priceGhs)
                            : "QTY SELECTED"}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => updateQuantity(tier, 1)}
                        disabled={
                          qty >=
                          Math.min(
                            tier.remainingSlots,
                            EVENT_CONFIG.maxTicketsPerTier
                          )
                        }
                        className="flex h-11 w-11 items-center justify-center border border-[#ccff00] bg-[#ccff00] text-[#050507] transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-30"
                        aria-label={`Add one ${tier.name} ticket`}
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  )}

                  {/* Decorative Y2K Barcode */}
                  <div className="mt-4 flex items-center justify-between gap-3 opacity-45">
                    <div className="y2k-barcode h-4 flex-1 text-zinc-300" />
                    <span className="font-mono text-[9px] tracking-[0.16em] text-zinc-400">
                      MNY-{tier.slug.slice(0, 3).toUpperCase()}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Sticky Bottom Order Summary Bar */}
      <div
        className={`fixed inset-x-0 bottom-0 z-30 border-t border-[#ccff00]/60 bg-[#050507]/95 backdrop-blur-xl transition-transform duration-300 ${
          totalCount > 0 ? "translate-y-0" : "translate-y-full pointer-events-none"
        }`}
      >
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#ccff00]/60 bg-[#ccff00]/15 text-[#ccff00]">
              <ShoppingBag className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="truncate font-mono text-xs font-bold text-white">
                {totalCount} TICKET{totalCount === 1 ? "" : "S"} &bull;{" "}
                <span className="text-[#ccff00]">{formatGhs(totalGhs)}</span>
              </div>
              <div className="truncate font-mono text-[10px] tracking-wider text-zinc-400">
                {selectedSummary}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setQuantities({})}
              className="hidden border border-white/20 px-4 py-2.5 font-mono text-[11px] tracking-[0.16em] text-zinc-400 transition-colors hover:border-white/40 hover:text-white sm:inline-flex"
            >
              CLEAR
            </button>
            <button
              type="button"
              onClick={() => setCheckoutOpen(true)}
              className="clip-y2k flex w-full items-center justify-center gap-2 bg-[#ccff00] px-6 py-3 font-mono text-xs font-bold tracking-[0.18em] text-[#050507] transition-all hover:bg-white hover:shadow-[0_0_24px_rgba(204,255,0,0.4)] sm:w-auto"
            >
              CHECKOUT ({formatGhs(totalGhs)})
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Checkout Modal */}
      <CheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        tiers={tiers}
        quantities={quantities}
        totalGhs={totalGhs}
        totalCount={totalCount}
        onOrderComplete={() => {
          setCheckoutOpen(false);
          setQuantities({});
          refreshInventory();
        }}
      />
    </section>
  );
}
