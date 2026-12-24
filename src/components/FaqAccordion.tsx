"use client";

import { useState } from "react";
import { Plus, Minus } from "lucide-react";
import { EVENT_FAQS } from "@/config/event";

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="bg-[#050507] py-20 sm:py-28">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <p className="mb-2 font-mono text-xs tracking-[0.26em] text-[#ccff00]">
            04 /// PROTOCOL &amp; INTEL
          </p>
          <h2 className="font-[var(--font-display)] text-3xl font-black uppercase tracking-tight sm:text-5xl">
            <span className="text-chrome">FAQ &amp; RULES</span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl font-mono text-xs tracking-wider text-zinc-400">
            Everything you need to know before scanning into El Wak Sports Stadium.
          </p>
        </div>

        <div className="space-y-3">
          {EVENT_FAQS.map((item, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={item.q}
                className={`border transition-colors ${
                  isOpen
                    ? "border-[#ccff00]/70 bg-[#0d0f15]"
                    : "border-white/15 bg-[#090a0e] hover:border-white/30"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left sm:px-6"
                  aria-expanded={isOpen}
                >
                  <span className="flex items-start gap-3">
                    <span className="mt-0.5 font-mono text-xs font-bold text-[#ccff00]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="text-sm font-bold text-white sm:text-base">
                      {item.q}
                    </span>
                  </span>
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center border font-mono ${
                      isOpen
                        ? "border-[#ccff00] bg-[#ccff00] text-[#050507]"
                        : "border-white/25 text-zinc-300"
                    }`}
                  >
                    {isOpen ? (
                      <Minus className="h-4 w-4" />
                    ) : (
                      <Plus className="h-4 w-4" />
                    )}
                  </span>
                </button>
                {isOpen && (
                  <div className="border-t border-white/10 px-5 pb-5 pt-4 pl-12 text-sm leading-relaxed text-zinc-300 sm:px-6 sm:pl-14">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
