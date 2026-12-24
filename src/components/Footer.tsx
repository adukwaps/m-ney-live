import Link from "next/link";
import { Mail, Phone, ArrowUpRight, ScanLine } from "lucide-react";
import { EVENT_ASSETS, EVENT_CONFIG } from "@/config/event";

export function Footer() {
  return (
    <footer className="border-t border-white/15 bg-[#040406] pb-28 pt-16 sm:pb-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <img
              src={EVENT_ASSETS.logo}
              alt={`${EVENT_CONFIG.name} logo`}
              className="h-10 w-auto object-contain"
            />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-zinc-400">
              {EVENT_CONFIG.name} — headlined by {EVENT_CONFIG.headliner}. December 29, 2026 at {EVENT_CONFIG.venue.name}, {EVENT_CONFIG.venue.district}, {EVENT_CONFIG.venue.city}.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-zinc-500">
              <span className="border border-white/15 px-2.5 py-1 text-zinc-300">
                PAYSTACK SECURED
              </span>
              <span className="border border-white/15 px-2.5 py-1 text-[#ccff00]">
                MTN MOMO
              </span>
              <span className="border border-white/15 px-2.5 py-1 text-zinc-300">
                TELECEL CASH
              </span>
              <span className="border border-white/15 px-2.5 py-1 text-zinc-300">
                AIRTELTIGO
              </span>
            </div>
          </div>

          {/* Socials */}
          <div className="md:col-span-3">
            <h3 className="mb-4 font-mono text-xs font-bold tracking-[0.22em] text-[#ccff00]">
              SOCIALS
            </h3>
            <ul className="space-y-2.5">
              {EVENT_CONFIG.socials.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-1.5 font-mono text-xs text-zinc-300 transition-colors hover:text-[#ccff00]"
                  >
                    {social.label}
                    <ArrowUpRight className="h-3.5 w-3.5 text-zinc-500 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#ccff00]" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div className="md:col-span-4">
            <h3 className="mb-4 font-mono text-xs font-bold tracking-[0.22em] text-[#ccff00]">
              SUPPORT &amp; OPS
            </h3>
            <div className="space-y-3 font-mono text-xs text-zinc-300">
              <a
                href={`mailto:${EVENT_CONFIG.supportEmail}`}
                className="flex items-center gap-2.5 transition-colors hover:text-[#ccff00]"
              >
                <Mail className="h-4 w-4 text-[#3b82f6]" />
                {EVENT_CONFIG.supportEmail}
              </a>
              <a
                href={`tel:${EVENT_CONFIG.supportPhone.replace(/\s+/g, "")}`}
                className="flex items-center gap-2.5 transition-colors hover:text-[#ccff00]"
              >
                <Phone className="h-4 w-4 text-[#3b82f6]" />
                {EVENT_CONFIG.supportPhone}
              </a>
              <div className="pt-2">
                <Link
                  href="/scan"
                  className="inline-flex items-center gap-2 border border-white/20 bg-white/5 px-3.5 py-2 text-[11px] tracking-[0.18em] text-zinc-200 transition-colors hover:border-[#ccff00] hover:text-[#ccff00]"
                >
                  <ScanLine className="h-3.5 w-3.5" />
                  GATE CHECK-IN SCANNER
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 font-mono text-[11px] text-zinc-500 sm:flex-row sm:items-center">
          <span>
            &copy; 2026 {EVENT_CONFIG.name.toUpperCase()}. ALL RIGHTS RESERVED.
          </span>
          <span>18+ EVENT // EL WAK SPORTS STADIUM, ACCRA</span>
        </div>
      </div>
    </footer>
  );
}
