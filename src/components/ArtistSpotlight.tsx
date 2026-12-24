import { Sparkles, Volume2, Disc3 } from "lucide-react";
import { EVENT_ASSETS, EVENT_CONFIG } from "@/config/event";

export function ArtistSpotlight() {
  return (
    <section
      id="spotlight"
      className="relative border-b border-white/10 bg-[#050507] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-2 font-mono text-xs tracking-[0.26em] text-[#ccff00]">
              01 /// HEADLINER TRANSMISSION
            </p>
            <h2 className="font-[var(--font-display)] text-3xl font-black uppercase tracking-tight sm:text-5xl">
              <span className="text-chrome">{EVENT_CONFIG.headliner}</span>{" "}
              <span className="text-[#3b82f6]">LIVE</span>
            </h2>
          </div>
          <p className="max-w-md font-mono text-xs leading-relaxed tracking-wider text-zinc-400">
            One night only under the Accra skyline. Full stadium sound rig, Y2K laser choreography, and an unforgettable {EVENT_CONFIG.shortName} setlist.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
          {/* Marble M$NEY Bust Feature */}
          <div className="chrome-panel group relative overflow-hidden md:col-span-7">
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-950 sm:aspect-[16/11]">
              <img
                src={EVENT_ASSETS.galleryOne}
                alt="M$NEY marble sculpture artwork"
                className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050507] via-[#050507]/20 to-transparent" />
              <div className="absolute left-4 top-4 border border-white/25 bg-black/70 px-3 py-1 font-mono text-[10px] tracking-[0.24em] text-[#ccff00] backdrop-blur-md">
                ARCHIVE // 001
              </div>
              <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.24em] text-zinc-300">
                    OFFICIAL VISUAL IDENTITY
                  </p>
                  <p className="font-[var(--font-display)] text-xl font-black tracking-wide text-white sm:text-2xl">
                    M$NEY ERA // ACCRA 26
                  </p>
                </div>
                <span className="border border-white/25 bg-black/70 px-3 py-1 font-mono text-[11px] text-white backdrop-blur-sm">
                  EST. 29.12.26
                </span>
              </div>
            </div>
          </div>

          {/* Polaroid Asake Portrait + Feature Pills */}
          <div className="flex flex-col gap-6 md:col-span-5">
            <div className="chrome-panel group relative overflow-hidden">
              <div className="relative aspect-square w-full overflow-hidden bg-zinc-950">
                <img
                  src={EVENT_ASSETS.galleryTwo}
                  alt="Asake polaroid close-up portrait"
                  className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050507]/80 via-transparent to-transparent" />
                <div className="absolute left-4 top-4 border border-[#3b82f6]/60 bg-black/70 px-3 py-1 font-mono text-[10px] tracking-[0.24em] text-[#93c5fd] backdrop-blur-md">
                  HEADLINER // 002
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: Volume2, label: "SOUND", value: "360° RIG" },
                { icon: Sparkles, label: "VISUALS", value: "Y2K LED" },
                { icon: Disc3, label: "FORMAT", value: "RAVE" },
              ].map(({ icon: Icon, label, value }) => (
                <div
                  key={label}
                  className="border border-white/15 bg-[#0c0c10] p-3 text-center transition-colors hover:border-[#ccff00]/60"
                >
                  <Icon className="mx-auto mb-1.5 h-4 w-4 text-[#ccff00]" />
                  <div className="font-mono text-[9px] tracking-[0.2em] text-zinc-500">
                    {label}
                  </div>
                  <div className="mt-0.5 font-mono text-xs font-bold text-white">
                    {value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
