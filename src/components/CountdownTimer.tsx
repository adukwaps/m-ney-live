"use client";

import { useEffect, useState } from "react";
import { Radio } from "lucide-react";

interface CountdownTimerProps {
  targetIso: string;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  live: boolean;
}

function calculateTimeLeft(targetIso: string): TimeLeft {
  const target = new Date(targetIso).getTime();
  const now = Date.now();
  const diff = target - now;

  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, live: true };
  }

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    live: false,
  };
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

export function CountdownTimer({ targetIso }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    setTimeLeft(calculateTimeLeft(targetIso));
    const timer = window.setInterval(() => {
      setTimeLeft(calculateTimeLeft(targetIso));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [targetIso]);

  if (timeLeft?.live) {
    return (
      <div className="live-pulse inline-flex flex-wrap items-center justify-center gap-3 border-2 border-[#ccff00] bg-[#ccff00]/15 px-6 py-4 backdrop-blur-md">
        <Radio className="h-5 w-5 animate-pulse text-[#ccff00]" />
        <span className="font-[var(--font-display)] text-lg font-black tracking-[0.14em] text-[#ccff00] sm:text-2xl">
          DOORS OPEN / LIVE NOW
        </span>
      </div>
    );
  }

  const units = [
    { label: "DAYS", value: timeLeft ? pad(timeLeft.days) : "--" },
    { label: "HRS", value: timeLeft ? pad(timeLeft.hours) : "--" },
    { label: "MIN", value: timeLeft ? pad(timeLeft.minutes) : "--" },
    { label: "SEC", value: timeLeft ? pad(timeLeft.seconds) : "--" },
  ];

  return (
    <div className="w-full max-w-xl">
      <div className="mb-2 flex items-center justify-between font-mono text-[10px] tracking-[0.26em] text-zinc-400">
        <span className="flex items-center gap-2">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#ccff00] shadow-[0_0_8px_#ccff00]" />
          COUNTDOWN TO KICKOFF
        </span>
        <span className="text-[#ccff00]">29.12.2026 // 20:00 GMT</span>
      </div>

      <div
        className="grid grid-cols-4 gap-2 sm:gap-3"
        role="timer"
        aria-live="off"
        aria-label="Countdown to M$NEY Live in Accra"
      >
        {units.map((unit, idx) => (
          <div
            key={unit.label}
            className="relative overflow-hidden border border-white/20 bg-[#08090e]/85 px-2 py-3 text-center backdrop-blur-md sm:px-4 sm:py-4"
          >
            {/* Top chrome edge highlight */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/60 to-transparent" />
            <div
              className={`font-mono text-2xl font-bold tabular-nums tracking-wider sm:text-4xl ${
                idx === 3 ? "text-[#ccff00]" : "text-chrome"
              }`}
            >
              {unit.value}
            </div>
            <div className="mt-1 font-mono text-[10px] tracking-[0.24em] text-zinc-400">
              {unit.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
