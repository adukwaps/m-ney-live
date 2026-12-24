"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { toPng } from "html-to-image";
import {
  Download,
  Printer,
  CheckCircle2,
  ArrowLeft,
  Loader2,
  AlertTriangle,
  Mail,
  MapPin,
  Calendar,
  ShieldCheck,
} from "lucide-react";
import type { OrderDTO, TicketDTO } from "@/types/ticketing";
import { EVENT_ASSETS, EVENT_CONFIG } from "@/config/event";
import { formatGhs, formatGhanaPhoneDisplay } from "@/lib/format";

interface TicketPassClientProps {
  reference: string;
  initialOrder: OrderDTO | null;
}

const TIER_STYLES: Record<
  string,
  { accent: string; badgeBg: string; border: string; diamond?: boolean }
> = {
  "early-bird": {
    accent: "#CCFF00",
    badgeBg: "rgba(204,255,0,0.12)",
    border: "border-[#CCFF00]/60",
  },
  regular: {
    accent: "#D6DCE6",
    badgeBg: "rgba(214,220,230,0.12)",
    border: "border-white/30",
  },
  vip: {
    accent: "#3B82F6",
    badgeBg: "rgba(59,130,246,0.16)",
    border: "border-[#3B82F6]/70",
  },
  diamond: {
    accent: "#F8FAFC",
    badgeBg: "rgba(255,255,255,0.14)",
    border: "border-white/60",
    diamond: true,
  },
};

function DigitalTicketCard({
  ticket,
  index,
  total,
}: {
  ticket: TicketDTO;
  index: number;
  total: number;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);

  const style = TIER_STYLES[ticket.tierId] ?? TIER_STYLES.regular;

  async function handleDownloadPng() {
    if (!cardRef.current) return;
    setDownloading(true);
    try {
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2.5,
        backgroundColor: "#050507",
      });
      const link = document.createElement("a");
      link.download = `MSNEY-ACCRA-${ticket.ticketCode}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("Failed to export ticket PNG:", err);
      // Fallback: download raw QR image directly
      const link = document.createElement("a");
      link.download = `QR-${ticket.ticketCode}.png`;
      link.href = ticket.qrDataUrl;
      link.click();
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="space-y-3">
      {/* Exportable Y2K Digital Pass */}
      <div
        ref={cardRef}
        className={`relative overflow-hidden border bg-[#090a0f] ${style.border} print:break-inside-avoid`}
      >
        {/* Top Accent Stripe */}
        <div
          className={`h-2 w-full ${style.diamond ? "diamond-shimmer" : ""}`}
          style={style.diamond ? undefined : { backgroundColor: style.accent }}
        />

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left Main Pass Info */}
          <div className="relative overflow-hidden p-6 md:col-span-8 md:p-7">
            {/* Subtle Background Asake Portrait Tint */}
            <img
              src={EVENT_ASSETS.asakeHero}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top opacity-20 mix-blend-luminosity"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#090a0f] via-[#090a0f]/90 to-[#090a0f]/75" />

            <div className="relative">
              {/* Top Row: Logo + Pass Counter */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4">
                <img
                  src={EVENT_ASSETS.logo}
                  alt={EVENT_CONFIG.name}
                  className="h-8 w-auto object-contain"
                />
                <span
                  className="border px-3 py-1 font-mono text-[11px] font-bold tracking-[0.2em]"
                  style={{
                    borderColor: `${style.accent}99`,
                    color: style.accent,
                    backgroundColor: style.badgeBg,
                  }}
                >
                  {ticket.tierName.toUpperCase()} &bull; {String(index + 1).padStart(2, "0")}/{String(total).padStart(2, "0")}
                </span>
              </div>

              {/* Event Headline */}
              <div className="mt-5">
                <p className="font-mono text-[10px] tracking-[0.26em] text-[#ccff00]">
                  HEADLINED BY {EVENT_CONFIG.headliner.toUpperCase()} // OFFICIAL ENTRY PASS
                </p>
                <h2 className="mt-1 font-[var(--font-display)] text-2xl font-black uppercase tracking-tight text-white sm:text-3xl">
                  {EVENT_CONFIG.name}
                </h2>
              </div>

              {/* Attendee & Metadata Grid */}
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <div className="font-mono text-[10px] tracking-[0.22em] text-zinc-400">
                    ATTENDEE
                  </div>
                  <div className="mt-1 text-lg font-bold text-white">
                    {ticket.attendeeName}
                  </div>
                </div>
                <div>
                  <div className="font-mono text-[10px] tracking-[0.22em] text-zinc-400">
                    UNIQUE TICKET ID
                  </div>
                  <div className="mt-1 font-mono text-base font-bold tracking-[0.14em] text-[#ccff00]">
                    {ticket.ticketCode}
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#ccff00]" />
                  <div>
                    <div className="font-mono text-xs font-bold text-white">
                      {EVENT_CONFIG.dateDisplay}
                    </div>
                    <div className="font-mono text-[11px] text-zinc-400">
                      {EVENT_CONFIG.timeDisplay}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#3b82f6]" />
                  <div>
                    <div className="font-mono text-xs font-bold text-white">
                      {EVENT_CONFIG.venue.name}
                    </div>
                    <div className="font-mono text-[11px] text-zinc-400">
                      {EVENT_CONFIG.venue.district}, Accra
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Status Row */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3 font-mono text-[10px] tracking-[0.2em]">
                <span
                  className={
                    ticket.checkedIn ? "text-amber-400" : "text-[#ccff00]"
                  }
                >
                  STATUS: {ticket.checkedIn ? "CHECKED IN" : "VALID // UNUSED"}
                </span>
                <span className="text-zinc-500">18+ • SINGLE SCAN ENTRY</span>
              </div>
            </div>
          </div>

          {/* Right Perforated QR Stub */}
          <div className="relative flex flex-col items-center justify-center border-t border-dashed border-white/25 bg-[#06070b] p-6 text-center md:col-span-4 md:border-l md:border-t-0">
            <div className="rounded bg-white p-2.5 shadow-[0_0_24px_rgba(255,255,255,0.12)]">
              <img
                src={ticket.qrDataUrl}
                alt={`QR Code for ${ticket.ticketCode}`}
                className="h-44 w-44 object-contain sm:h-48 sm:w-48"
              />
            </div>
            <div className="mt-3 font-mono text-xs font-bold tracking-[0.16em] text-white">
              {ticket.ticketCode}
            </div>
            <p className="mt-1 font-mono text-[10px] tracking-[0.18em] text-zinc-400">
              SCAN AT EL WAK GATE
            </p>
            <div className="y2k-barcode mt-4 h-4 w-full max-w-[190px] text-zinc-500 opacity-60" />
          </div>
        </div>
      </div>

      {/* Action Buttons (Hidden when printing) */}
      <div className="flex flex-wrap justify-end gap-3 print:hidden">
        <button
          type="button"
          onClick={handleDownloadPng}
          disabled={downloading}
          className="clip-y2k inline-flex items-center gap-2 bg-[#ccff00] px-5 py-2.5 font-mono text-xs font-bold tracking-[0.18em] text-[#050507] transition-all hover:bg-white disabled:opacity-60"
        >
          {downloading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Download className="h-4 w-4" />
          )}
          DOWNLOAD / SAVE TICKET (PNG)
        </button>
      </div>
    </div>
  );
}

export function TicketPassClient({
  reference,
  initialOrder,
}: TicketPassClientProps) {
  const [order, setOrder] = useState<OrderDTO | null>(initialOrder);
  const [verifying, setVerifying] = useState(
    !initialOrder || initialOrder.status !== "paid"
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (order?.status === "paid" && order.tickets.length > 0) {
      setVerifying(false);
      return;
    }

    let cancelled = false;
    async function verifyOrder() {
      setVerifying(true);
      setError(null);
      try {
        const res = await fetch(
          `/api/paystack/verify?reference=${encodeURIComponent(reference)}`,
          { cache: "no-store" }
        );
        const data = (await res.json()) as {
          verified?: boolean;
          order?: OrderDTO;
          error?: string;
        };
        if (cancelled) return;
        if (res.ok && data.order && data.order.status === "paid") {
          setOrder(data.order);
        } else {
          setError(
            data.error ||
              "We could not confirm this payment yet. If you were debited, wait a moment and refresh."
          );
        }
      } catch {
        if (!cancelled) {
          setError("Network error while verifying your ticket order.");
        }
      } finally {
        if (!cancelled) setVerifying(false);
      }
    }

    verifyOrder();
    return () => {
      cancelled = true;
    };
  }, [reference, order?.status, order?.tickets.length]);

  if (verifying) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-28 text-center">
        <Loader2 className="mx-auto h-10 w-10 animate-spin text-[#ccff00]" />
        <h1 className="mt-5 font-[var(--font-display)] text-2xl font-black uppercase text-white">
          CONFIRMING PAYMENT
        </h1>
        <p className="mt-2 font-mono text-xs tracking-wider text-zinc-400">
          Verifying transaction {reference} with Paystack &amp; issuing encrypted QR passes...
        </p>
      </div>
    );
  }

  if (!order || order.status !== "paid") {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <div className="chrome-panel p-8">
          <AlertTriangle className="mx-auto h-10 w-10 text-amber-400" />
          <h1 className="mt-4 font-[var(--font-display)] text-2xl font-black uppercase text-white">
            ORDER NOT CONFIRMED
          </h1>
          <p className="mt-3 text-sm text-zinc-300">
            {error || `No paid tickets found for reference ${reference}.`}
          </p>
          <p className="mt-3 font-mono text-xs text-zinc-500">
            REF: {reference}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="clip-y2k bg-[#ccff00] px-5 py-3 font-mono text-xs font-bold tracking-[0.18em] text-[#050507]"
            >
              RETRY VERIFICATION
            </button>
            <Link
              href="/"
              className="border border-white/25 px-5 py-3 font-mono text-xs font-bold tracking-[0.18em] text-white"
            >
              BACK TO EVENT
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      {/* Top Navigation */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 print:hidden">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.18em] text-zinc-400 transition-colors hover:text-[#ccff00]"
        >
          <ArrowLeft className="h-4 w-4" />
          BACK TO {EVENT_CONFIG.shortName} ACCRA
        </Link>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 border border-white/25 bg-white/5 px-4 py-2 font-mono text-xs tracking-[0.16em] text-white transition-colors hover:border-[#ccff00] hover:text-[#ccff00]"
        >
          <Printer className="h-4 w-4" />
          PRINT / SAVE PDF
        </button>
      </div>

      {/* Confirmation Hero Header */}
      <div className="chrome-panel mb-10 p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs font-bold tracking-[0.22em] text-[#ccff00]">
              <CheckCircle2 className="h-4 w-4" />
              PAYMENT CONFIRMED // YOU&apos;RE LOCKED IN
            </div>
            <h1 className="mt-2 font-[var(--font-display)] text-2xl font-black uppercase tracking-tight text-white sm:text-4xl">
              YOUR DIGITAL PASS{order.tickets.length === 1 ? "" : "ES"}
            </h1>
            <p className="mt-2 font-mono text-xs text-zinc-400">
              ORDER #{order.reference} &bull; {formatGhs(order.totalAmountGhs)} &bull;{" "}
              {formatGhanaPhoneDisplay(order.phone)}
            </p>
          </div>

          <div className="flex flex-col items-start gap-2 border border-white/15 bg-[#050507] px-4 py-3 font-mono text-[11px] sm:items-end">
            <span className="flex items-center gap-1.5 text-zinc-300">
              <Mail className="h-3.5 w-3.5 text-[#ccff00]" />
              {order.emailSent
                ? `Sent to ${order.email}`
                : `Order linked to ${order.email}`}
            </span>
            <span className="flex items-center gap-1.5 text-zinc-500">
              <ShieldCheck className="h-3.5 w-3.5 text-[#3b82f6]" />
              {order.tickets.length} UNIQUE QR CODE
              {order.tickets.length === 1 ? "" : "S"} ISSUED
            </span>
          </div>
        </div>
      </div>

      {/* Ticket Cards List */}
      <div className="space-y-8">
        {order.tickets.map((ticket, index) => (
          <DigitalTicketCard
            key={ticket.id}
            ticket={ticket}
            index={index}
            total={order.tickets.length}
          />
        ))}
      </div>

      {/* Gate Tips */}
      <div className="mt-10 border border-white/15 bg-[#0a0b10] p-5 font-mono text-xs leading-relaxed text-zinc-400 print:hidden">
        <strong className="text-white">GATE CHECK-IN TIP:</strong> Download each pass as a PNG for offline access in case mobile signal is congested at El Wak Sports Stadium. Turn your screen brightness up when presenting the QR code. Do not share screenshots online — each code works once.
      </div>
    </div>
  );
}
