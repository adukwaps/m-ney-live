"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  X,
  Lock,
  Smartphone,
  CreditCard,
  Loader2,
  AlertTriangle,
  ShieldCheck,
} from "lucide-react";
import type { TierDTO } from "@/types/ticketing";
import { formatGhs, normalizeGhanaPhone } from "@/lib/format";

interface CheckoutModalProps {
  open: boolean;
  onClose: () => void;
  tiers: TierDTO[];
  quantities: Record<string, number>;
  totalGhs: number;
  totalCount: number;
  onOrderComplete: () => void;
}

export function CheckoutModal({
  open,
  onClose,
  tiers,
  quantities,
  totalGhs,
  totalCount,
  onOrderComplete,
}: CheckoutModalProps) {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("+233 ");
  const [status, setStatus] = useState<
    "idle" | "initializing" | "awaiting_payment" | "verifying"
  >("idle");
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const selectedItems = tiers
    .filter((tier) => (quantities[tier.id] ?? 0) > 0)
    .map((tier) => ({
      tierId: tier.id,
      tierName: tier.name,
      unitPriceGhs: tier.priceGhs,
      quantity: quantities[tier.id] ?? 0,
    }));

  const isBusy = status !== "idle";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (fullName.trim().length < 2) {
      setError("Please enter your full name as it should appear on the ticket.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address to receive your QR tickets.");
      return;
    }

    const normalizedPhone = normalizeGhanaPhone(phone);
    if (!normalizedPhone) {
      setError(
        "Enter a valid Ghana phone number (e.g. +233 24 123 4567 or 0241234567)."
      );
      return;
    }

    if (selectedItems.length === 0) {
      setError("Select at least one ticket before checking out.");
      return;
    }

    setStatus("initializing");

    try {
      // 1. Server-side Paystack transaction initialization (returns access_code)
      const initRes = await fetch("/api/paystack/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: normalizedPhone,
          items: selectedItems.map((i) => ({
            tierId: i.tierId,
            quantity: i.quantity,
          })),
        }),
      });

      const initData = (await initRes.json()) as {
        reference?: string;
        accessCode?: string;
        error?: string;
      };

      if (!initRes.ok || !initData.accessCode || !initData.reference) {
        throw new Error(
          initData.error || "Unable to initialize Paystack checkout."
        );
      }

      const { accessCode, reference } = initData;

      // 2. Dynamically load Paystack InlineJS & resume transaction with server access_code
      setStatus("awaiting_payment");
      const PaystackModule = await import("@paystack/inline-js");
      const PaystackPop = PaystackModule.default;
      const popup = new PaystackPop();

      popup.resumeTransaction(accessCode, {
        onSuccess: async () => {
          setStatus("verifying");
          try {
            const verifyRes = await fetch(
              `/api/paystack/verify?reference=${encodeURIComponent(reference)}`,
              { cache: "no-store" }
            );
            const verifyData = (await verifyRes.json()) as {
              verified?: boolean;
              error?: string;
            };

            if (!verifyRes.ok || !verifyData.verified) {
              throw new Error(
                verifyData.error ||
                  "Payment completed, but verification is still pending. Please refresh your ticket page."
              );
            }

            onOrderComplete();
            router.push(`/ticket/${encodeURIComponent(reference)}`);
          } catch (verifyErr) {
            setStatus("idle");
            setError(
              verifyErr instanceof Error
                ? verifyErr.message
                : "Could not verify payment automatically."
            );
          }
        },
        onCancel: () => {
          setStatus("idle");
          setError(
            "Payment window closed before completion. No charge was confirmed."
          );
        },
        onError: (err: unknown) => {
          setStatus("idle");
          const msg =
            err && typeof err === "object" && "message" in err
              ? String((err as { message?: unknown }).message)
              : "Paystack checkout encountered an error.";
          setError(msg);
        },
      });
    } catch (err) {
      setStatus("idle");
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while starting checkout."
      );
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-0 backdrop-blur-md sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
    >
      <div className="chrome-panel relative max-h-[92vh] w-full max-w-lg overflow-y-auto border border-white/25 bg-[#090a0f]">
        {/* Top Acid Bar */}
        <div className="h-1 w-full bg-gradient-to-r from-[#ccff00] via-[#3b82f6] to-[#ccff00]" />

        <div className="flex items-start justify-between border-b border-white/10 px-5 py-4 sm:px-6">
          <div>
            <p className="font-mono text-[10px] tracking-[0.26em] text-[#ccff00]">
              PAYSTACK GHANA // SECURE CHECKOUT
            </p>
            <h3
              id="checkout-modal-title"
              className="mt-1 font-[var(--font-display)] text-lg font-black uppercase text-white sm:text-xl"
            >
              COMPLETE ORDER
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isBusy}
            className="flex h-9 w-9 items-center justify-center border border-white/20 text-zinc-300 transition-colors hover:border-[#ccff00] hover:text-[#ccff00] disabled:opacity-40"
            aria-label="Close checkout"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 px-5 py-5 sm:px-6 sm:py-6">
          {/* Selected Order Summary */}
          <div className="border border-white/15 bg-[#050507] p-4">
            <div className="mb-2.5 flex items-center justify-between font-mono text-[10px] tracking-[0.22em] text-zinc-400">
              <span>PASS BREAKDOWN ({totalCount})</span>
              <span>GHS</span>
            </div>
            <div className="space-y-2">
              {selectedItems.map((item) => (
                <div
                  key={item.tierId}
                  className="flex items-center justify-between font-mono text-xs text-zinc-200"
                >
                  <span>
                    <strong className="text-[#ccff00]">{item.quantity}×</strong>{" "}
                    {item.tierName}
                  </span>
                  <span>{formatGhs(item.unitPriceGhs * item.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3 font-mono">
              <span className="text-xs tracking-[0.18em] text-zinc-400">
                TOTAL DUE
              </span>
              <span className="text-lg font-bold text-[#ccff00]">
                {formatGhs(totalGhs)}
              </span>
            </div>
          </div>

          {/* Attendee Form */}
          <div className="space-y-4">
            <div>
              <label
                htmlFor="checkout-fullName"
                className="mb-1.5 block font-mono text-[11px] tracking-[0.2em] text-zinc-300"
              >
                FULL NAME *
              </label>
              <input
                id="checkout-fullName"
                type="text"
                required
                disabled={isBusy}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Kwame Mensah"
                className="w-full border border-white/20 bg-[#050507] px-3.5 py-3 text-sm text-white placeholder:text-zinc-600 focus:border-[#ccff00] focus:outline-none disabled:opacity-50"
              />
            </div>

            <div>
              <label
                htmlFor="checkout-email"
                className="mb-1.5 block font-mono text-[11px] tracking-[0.2em] text-zinc-300"
              >
                EMAIL ADDRESS *{" "}
                <span className="text-zinc-500">(QR tickets sent here)</span>
              </label>
              <input
                id="checkout-email"
                type="email"
                required
                disabled={isBusy}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="kwame@example.com"
                className="w-full border border-white/20 bg-[#050507] px-3.5 py-3 text-sm text-white placeholder:text-zinc-600 focus:border-[#ccff00] focus:outline-none disabled:opacity-50"
              />
            </div>

            <div>
              <label
                htmlFor="checkout-phone"
                className="mb-1.5 block font-mono text-[11px] tracking-[0.2em] text-zinc-300"
              >
                GHANA PHONE / MOMO NUMBER *
              </label>
              <input
                id="checkout-phone"
                type="tel"
                required
                disabled={isBusy}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+233 24 123 4567"
                className="w-full border border-white/20 bg-[#050507] px-3.5 py-3 font-mono text-sm text-white placeholder:text-zinc-600 focus:border-[#ccff00] focus:outline-none disabled:opacity-50"
              />
              <p className="mt-1 font-mono text-[10px] text-zinc-500">
                Supports MTN MoMo, Telecel Cash &amp; AirtelTigo Money (+233)
              </p>
            </div>
          </div>

          {/* Payment Channels */}
          <div className="flex flex-wrap items-center gap-2 border border-white/10 bg-white/[0.03] px-3.5 py-2.5 font-mono text-[10px] tracking-[0.14em] text-zinc-300">
            <span className="inline-flex items-center gap-1.5 text-[#ccff00]">
              <Smartphone className="h-3.5 w-3.5" />
              MTN MoMo
            </span>
            <span className="text-zinc-600">•</span>
            <span>Telecel Cash</span>
            <span className="text-zinc-600">•</span>
            <span>AirtelTigo</span>
            <span className="text-zinc-600">•</span>
            <span className="inline-flex items-center gap-1">
              <CreditCard className="h-3.5 w-3.5 text-[#93c5fd]" />
              Cards
            </span>
          </div>

          {error && (
            <div className="flex items-start gap-2.5 border border-red-500/50 bg-red-950/40 p-3.5 text-xs leading-relaxed text-red-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={isBusy}
            className="clip-y2k flex w-full items-center justify-center gap-2.5 bg-[#ccff00] px-6 py-4 font-mono text-xs font-bold tracking-[0.2em] text-[#050507] transition-all hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {status === "initializing" && (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                INITIALIZING PAYSTACK...
              </>
            )}
            {status === "awaiting_payment" && (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                AWAITING PAYMENT CONFIRMATION...
              </>
            )}
            {status === "verifying" && (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                VERIFYING &amp; ISSUING QR TICKETS...
              </>
            )}
            {status === "idle" && (
              <>
                <Lock className="h-4 w-4" />
                PAY {formatGhs(totalGhs)} VIA PAYSTACK
              </>
            )}
          </button>

          <p className="flex items-center justify-center gap-1.5 text-center font-mono text-[10px] text-zinc-500">
            <ShieldCheck className="h-3.5 w-3.5 text-[#ccff00]" />
            Server-verified GHS transaction &bull; Instant encrypted QR issuance
          </p>
        </form>
      </div>
    </div>
  );
}
