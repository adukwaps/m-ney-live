"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import {
  Camera,
  CameraOff,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Lock,
  LogOut,
  Search,
  Loader2,
  ArrowLeft,
  RefreshCw,
} from "lucide-react";
import { EVENT_ASSETS, EVENT_CONFIG } from "@/config/event";
import { formatDateTimeGmt } from "@/lib/format";

interface TierStat {
  tierId: string;
  name: string;
  issued: number;
  checkedIn: number;
  remainingSlots: number;
  totalSlots: number;
}

interface ScanStats {
  totalIssued: number;
  totalCheckedIn: number;
  breakdown: TierStat[];
}

interface ScanResult {
  result: "VALID" | "ALREADY_USED" | "INVALID" | "VALID_PREVIEW";
  message: string;
  ticketCode?: string;
  ticket?: {
    ticketCode: string;
    tierName: string;
    attendeeName: string;
    attendeeEmail: string;
    attendeePhone: string;
    orderReference: string;
    checkedIn: boolean;
    checkedInAt: string | null;
    checkedInBy: string | null;
  };
}

export function ScanConsoleClient({
  initialAuthenticated,
}: {
  initialAuthenticated: boolean;
}) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [staffLabel, setStaffLabel] = useState("Main Gate A");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [stats, setStats] = useState<ScanStats | null>(null);
  const [manualCode, setManualCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [lastResult, setLastResult] = useState<ScanResult | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const scannerRef = useRef<{ stop: () => Promise<void>; clear: () => void } | null>(null);
  const lastScannedRef = useRef<{ value: string; at: number }>({ value: "", at: 0 });

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch("/api/scan/auth", { cache: "no-store" });
      const data = (await res.json()) as {
        authenticated: boolean;
        stats?: ScanStats;
      };
      if (data.authenticated) {
        setAuthenticated(true);
        if (data.stats) setStats(data.stats);
      } else {
        setAuthenticated(false);
      }
    } catch {
      // ignore transient errors
    }
  }, []);

  useEffect(() => {
    if (authenticated) {
      fetchStats();
    }
  }, [authenticated, fetchStats]);

  // Cleanup camera on unmount
  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {});
      }
    };
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch("/api/scan/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, staffLabel }),
      });
      const data = (await res.json()) as {
        authenticated?: boolean;
        stats?: ScanStats;
        error?: string;
      };
      if (!res.ok || !data.authenticated) {
        setAuthError(data.error || "Invalid staff passcode.");
        return;
      }
      setAuthenticated(true);
      setPassword("");
      if (data.stats) setStats(data.stats);
    } catch {
      setAuthError("Unable to reach authentication server.");
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleLogout() {
    if (cameraActive) {
      await stopCamera();
    }
    await fetch("/api/scan/auth", { method: "DELETE" });
    setAuthenticated(false);
    setStats(null);
    setLastResult(null);
  }

  const verifyPayload = useCallback(
    async (payload: string, action: "checkin" | "lookup" = "checkin") => {
      const trimmed = payload.trim();
      if (!trimmed) return;
      setVerifying(true);
      try {
        const res = await fetch("/api/scan/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ payload: trimmed, action }),
        });
        if (res.status === 401) {
          setAuthenticated(false);
          return;
        }
        const data = (await res.json()) as ScanResult;
        setLastResult(data);
        fetchStats();
      } catch {
        setLastResult({
          result: "INVALID",
          message: "Network error while checking ticket.",
        });
      } finally {
        setVerifying(false);
      }
    },
    [fetchStats]
  );

  async function startCamera() {
    setCameraError(null);
    try {
      const { Html5Qrcode } = await import("html5-qrcode");
      const scanner = new Html5Qrcode("msney-qr-reader");
      scannerRef.current = scanner;
      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        (decodedText: string) => {
          const now = Date.now();
          // Debounce repeated reads of the same QR code for 3 seconds
          if (
            lastScannedRef.current.value === decodedText &&
            now - lastScannedRef.current.at < 3000
          ) {
            return;
          }
          lastScannedRef.current = { value: decodedText, at: now };
          verifyPayload(decodedText, "checkin");
        },
        () => {
          // ignore per-frame decode misses
        }
      );
      setCameraActive(true);
    } catch (err) {
      setCameraError(
        err instanceof Error
          ? err.message
          : "Camera permission denied or unavailable on this device."
      );
      setCameraActive(false);
    }
  }

  async function stopCamera() {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch {
        // ignore stop errors
      }
      scannerRef.current = null;
    }
    setCameraActive(false);
  }

  if (!authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4 py-12">
        <div className="chrome-panel w-full max-w-md p-6 sm:p-8">
          <div className="mb-6 flex items-center justify-between">
            <img
              src={EVENT_ASSETS.logo}
              alt={EVENT_CONFIG.name}
              className="h-8 w-auto"
            />
            <span className="border border-[#ccff00]/50 px-2.5 py-1 font-mono text-[10px] tracking-[0.2em] text-[#ccff00]">
              STAFF ONLY
            </span>
          </div>

          <h1 className="font-[var(--font-display)] text-2xl font-black uppercase text-white">
            GATE SCANNER
          </h1>
          <p className="mt-2 font-mono text-xs text-zinc-400">
            El Wak Sports Stadium check-in console. Enter staff passcode to scan QR tickets.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="scan-staff-label"
                className="mb-1.5 block font-mono text-[11px] tracking-[0.18em] text-zinc-300"
              >
                GATE / DEVICE LABEL
              </label>
              <input
                id="scan-staff-label"
                type="text"
                value={staffLabel}
                onChange={(e) => setStaffLabel(e.target.value)}
                placeholder="Main Gate A"
                className="w-full border border-white/20 bg-[#050507] px-3.5 py-3 font-mono text-sm text-white focus:border-[#ccff00] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="scan-password"
                className="mb-1.5 block font-mono text-[11px] tracking-[0.18em] text-zinc-300"
              >
                STAFF PASSCODE
              </label>
              <input
                id="scan-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter gate passcode"
                className="w-full border border-white/20 bg-[#050507] px-3.5 py-3 font-mono text-sm text-white focus:border-[#ccff00] focus:outline-none"
              />
            </div>

            {authError && (
              <div className="border border-red-500/50 bg-red-950/40 px-3.5 py-2.5 font-mono text-xs text-red-200">
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="clip-y2k flex w-full items-center justify-center gap-2 bg-[#ccff00] py-3.5 font-mono text-xs font-bold tracking-[0.2em] text-[#050507] hover:bg-white disabled:opacity-60"
            >
              {authLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Lock className="h-4 w-4" />
              )}
              UNLOCK SCANNER
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.16em] text-zinc-500 hover:text-zinc-200"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              BACK TO EVENT SITE
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-10">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-4">
        <div className="flex items-center gap-3">
          <img
            src={EVENT_ASSETS.logo}
            alt={EVENT_CONFIG.name}
            className="h-8 w-auto"
          />
          <div>
            <div className="font-mono text-xs font-bold tracking-[0.2em] text-[#ccff00]">
              GATE CHECK-IN // {staffLabel.toUpperCase()}
            </div>
            <div className="font-mono text-[10px] text-zinc-400">
              EL WAK SPORTS STADIUM
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchStats}
            className="inline-flex items-center gap-1.5 border border-white/20 bg-white/5 px-3 py-2 font-mono text-[11px] text-zinc-300 hover:border-[#ccff00] hover:text-[#ccff00]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            SYNC
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 border border-white/20 bg-white/5 px-3 py-2 font-mono text-[11px] text-zinc-300 hover:border-red-400 hover:text-red-400"
          >
            <LogOut className="h-3.5 w-3.5" />
            LOCK
          </button>
        </div>
      </div>

      {/* Live Check-In Stats */}
      {stats && (
        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
          <div className="border border-[#ccff00]/50 bg-[#0c0d12] p-3.5 col-span-2 sm:col-span-1">
            <div className="font-mono text-[10px] tracking-[0.18em] text-[#ccff00]">
              TOTAL IN
            </div>
            <div className="mt-1 font-mono text-xl font-bold text-white">
              {stats.totalCheckedIn}
              <span className="text-sm text-zinc-500">/{stats.totalIssued}</span>
            </div>
          </div>
          {stats.breakdown.map((tier) => (
            <div
              key={tier.tierId}
              className="border border-white/15 bg-[#0c0d12] p-3.5"
            >
              <div className="font-mono text-[10px] tracking-[0.18em] text-zinc-400">
                {tier.name.toUpperCase()}
              </div>
              <div className="mt-1 font-mono text-lg font-bold text-white">
                {tier.checkedIn}
                <span className="text-xs text-zinc-500">/{tier.issued}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Last Scan Result Banner */}
      {lastResult && (
        <div
          className={`mb-6 border-2 p-5 sm:p-6 ${
            lastResult.result === "VALID" || lastResult.result === "VALID_PREVIEW"
              ? "border-[#ccff00] bg-[#ccff00]/15 text-[#ccff00]"
              : lastResult.result === "ALREADY_USED"
              ? "border-amber-400 bg-amber-950/50 text-amber-200"
              : "border-red-500 bg-red-950/50 text-red-200"
          }`}
        >
          <div className="flex items-start gap-3">
            {lastResult.result === "VALID" ||
            lastResult.result === "VALID_PREVIEW" ? (
              <CheckCircle2 className="h-8 w-8 shrink-0 text-[#ccff00]" />
            ) : lastResult.result === "ALREADY_USED" ? (
              <AlertTriangle className="h-8 w-8 shrink-0 text-amber-400" />
            ) : (
              <XCircle className="h-8 w-8 shrink-0 text-red-400" />
            )}

            <div className="min-w-0 flex-1">
              <div className="font-[var(--font-display)] text-xl font-black uppercase tracking-wide sm:text-2xl">
                {lastResult.message}
              </div>

              {lastResult.ticket && (
                <div className="mt-2 grid grid-cols-1 gap-1.5 font-mono text-xs text-white/90 sm:grid-cols-2">
                  <div>
                    <span className="text-zinc-400">NAME: </span>
                    {lastResult.ticket.attendeeName}
                  </div>
                  <div>
                    <span className="text-zinc-400">TIER: </span>
                    {lastResult.ticket.tierName}
                  </div>
                  <div>
                    <span className="text-zinc-400">CODE: </span>
                    {lastResult.ticket.ticketCode}
                  </div>
                  <div>
                    <span className="text-zinc-400">ORDER: </span>
                    {lastResult.ticket.orderReference}
                  </div>
                  {lastResult.ticket.checkedInAt && (
                    <div className="sm:col-span-2">
                      <span className="text-zinc-400">SCANNED AT: </span>
                      {formatDateTimeGmt(lastResult.ticket.checkedInAt)}{" "}
                      {lastResult.ticket.checkedInBy
                        ? `(${lastResult.ticket.checkedInBy})`
                        : ""}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Scanner Grid: Camera + Manual Input */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
        {/* Camera Scanner */}
        <div className="chrome-panel p-5 md:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <span className="font-mono text-xs font-bold tracking-[0.2em] text-white">
              CAMERA QR SCANNER
            </span>
            {cameraActive ? (
              <button
                type="button"
                onClick={stopCamera}
                className="inline-flex items-center gap-1.5 border border-red-500/60 bg-red-950/40 px-3 py-1.5 font-mono text-[11px] font-bold text-red-300"
              >
                <CameraOff className="h-3.5 w-3.5" />
                STOP CAMERA
              </button>
            ) : (
              <button
                type="button"
                onClick={startCamera}
                className="clip-y2k inline-flex items-center gap-1.5 bg-[#ccff00] px-4 py-1.5 font-mono text-[11px] font-bold text-[#050507]"
              >
                <Camera className="h-3.5 w-3.5" />
                START CAMERA
              </button>
            )}
          </div>

          <div className="relative overflow-hidden border border-white/15 bg-black">
            <div id="msney-qr-reader" className="min-h-[280px] w-full" />
            {!cameraActive && (
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                <Camera className="h-10 w-10 text-zinc-600" />
                <p className="mt-3 font-mono text-xs text-zinc-400">
                  Tap <strong className="text-[#ccff00]">START CAMERA</strong> to scan attendee QR passes
                </p>
              </div>
            )}
          </div>

          {cameraError && (
            <p className="mt-3 font-mono text-xs text-amber-300">
              {cameraError}
            </p>
          )}
        </div>

        {/* Manual Code Entry */}
        <div className="chrome-panel p-5 md:col-span-5">
          <div className="mb-4 font-mono text-xs font-bold tracking-[0.2em] text-white">
            MANUAL TICKET LOOKUP
          </div>
          <p className="mb-4 text-xs leading-relaxed text-zinc-400">
            Enter a ticket ID printed below the QR code (e.g.{" "}
            <span className="font-mono text-zinc-200">MNY-ACC-8K4P-9Z2M</span>).
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              verifyPayload(manualCode, "checkin");
            }}
            className="space-y-3"
          >
            <input
              type="text"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value.toUpperCase())}
              placeholder="MNY-ACC-XXXX-XXXX"
              className="w-full border border-white/20 bg-[#050507] px-3.5 py-3 font-mono text-sm uppercase tracking-wider text-white placeholder:text-zinc-600 focus:border-[#ccff00] focus:outline-none"
            />
            <button
              type="submit"
              disabled={verifying || manualCode.trim().length < 8}
              className="clip-y2k flex w-full items-center justify-center gap-2 bg-[#ccff00] py-3 font-mono text-xs font-bold tracking-[0.18em] text-[#050507] disabled:opacity-40"
            >
              {verifying ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}
              CHECK IN TICKET
            </button>
            <button
              type="button"
              disabled={verifying || manualCode.trim().length < 8}
              onClick={() => verifyPayload(manualCode, "lookup")}
              className="flex w-full items-center justify-center gap-2 border border-white/20 bg-white/5 py-2.5 font-mono text-xs font-bold tracking-[0.18em] text-zinc-200 hover:border-white/40 disabled:opacity-40"
            >
              <Search className="h-3.5 w-3.5" />
              LOOKUP ONLY (NO CHECK-IN)
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
