"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Menu, X, ScanLine, Ticket } from "lucide-react";
import { EVENT_ASSETS, EVENT_CONFIG } from "@/config/event";

const NAV_LINKS = [
  { href: "#tickets", label: "TICKETS" },
  { href: "#spotlight", label: "ASAKE" },
  { href: "#venue", label: "VENUE" },
  { href: "#faq", label: "FAQ" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        scrolled
          ? "border-b border-white/15 bg-[#050507]/90 backdrop-blur-xl"
          : "border-b border-transparent bg-gradient-to-b from-[#050507]/85 to-transparent"
      }`}
    >
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo Slot */}
        <Link
          href="#top"
          className="flex shrink-0 items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ccff00]"
          aria-label={EVENT_CONFIG.name}
        >
          <img
            src={EVENT_ASSETS.logo}
            alt={`${EVENT_CONFIG.name} logo`}
            className="h-9 w-auto object-contain sm:h-10"
          />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="font-mono text-xs font-medium tracking-[0.2em] text-zinc-300 transition-colors hover:text-[#ccff00]"
            >
              {link.label}
            </a>
          ))}
          <Link
            href="/scan"
            className="inline-flex items-center gap-1.5 font-mono text-xs tracking-[0.16em] text-zinc-400 transition-colors hover:text-white"
            title="Staff Gate Scanner"
          >
            <ScanLine className="h-3.5 w-3.5" />
            STAFF
          </Link>
        </nav>

        {/* CTA + Mobile Toggle */}
        <div className="flex items-center gap-3">
          <a
            href="#tickets"
            className="clip-y2k hidden items-center gap-2 bg-[#ccff00] px-5 py-2.5 font-mono text-xs font-bold tracking-[0.16em] text-[#050507] transition-all hover:bg-white hover:shadow-[0_0_24px_rgba(204,255,0,0.45)] sm:inline-flex"
          >
            <Ticket className="h-3.5 w-3.5" />
            GET TICKETS
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center border border-white/20 bg-black/60 text-white transition-colors hover:border-[#ccff00] hover:text-[#ccff00] md:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="border-t border-white/10 bg-[#050507]/98 px-4 pb-6 pt-4 backdrop-blur-xl md:hidden">
          <div className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="border-b border-white/10 py-3 font-mono text-sm tracking-[0.2em] text-zinc-200 transition-colors hover:text-[#ccff00]"
              >
                {link.label}
              </a>
            ))}
            <Link
              href="/scan"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2 border-b border-white/10 py-3 font-mono text-sm tracking-[0.2em] text-zinc-400 hover:text-white"
            >
              <ScanLine className="h-4 w-4" />
              STAFF GATE SCANNER
            </Link>
            <a
              href="#tickets"
              onClick={() => setMenuOpen(false)}
              className="clip-y2k mt-2 inline-flex items-center justify-center gap-2 bg-[#ccff00] px-5 py-3.5 font-mono text-xs font-bold tracking-[0.2em] text-[#050507]"
            >
              <Ticket className="h-4 w-4" />
              GET TICKETS NOW
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
