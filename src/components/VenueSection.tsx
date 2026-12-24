import { MapPin, Clock, Navigation, ShieldCheck } from "lucide-react";
import { EVENT_ASSETS, EVENT_CONFIG, VENUE_TIMELINE } from "@/config/event";

export function VenueSection() {
  return (
    <section
      id="venue"
      className="relative overflow-hidden border-y border-white/10 bg-[#050507] py-20 sm:py-28"
    >
      {/* Background Venue Image Slot */}
      <div className="pointer-events-none absolute inset-0">
        <img
          src={EVENT_ASSETS.venueBg}
          alt="El Wak Sports Stadium map graphic"
          className="h-full w-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#050507] via-[#050507]/85 to-[#050507]/70" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050507] via-transparent to-[#050507]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          {/* Left: Stadium Details */}
          <div className="lg:col-span-7">
            <p className="mb-3 font-mono text-xs tracking-[0.26em] text-[#ccff00]">
              03 /// COORDINATES &amp; VENUE
            </p>
            <h2 className="font-[var(--font-display)] text-3xl font-black uppercase leading-tight tracking-tight sm:text-5xl">
              <span className="text-chrome">{EVENT_CONFIG.venue.name}</span>
            </h2>
            <p className="mt-3 font-mono text-sm tracking-[0.16em] text-[#93c5fd]">
              {EVENT_CONFIG.venue.district.toUpperCase()} //{" "}
              {EVENT_CONFIG.venue.city.toUpperCase()}
            </p>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="border border-white/15 bg-[#090a0f]/90 p-5 backdrop-blur-md">
                <div className="mb-2 flex items-center gap-2 font-mono text-[11px] tracking-[0.2em] text-[#ccff00]">
                  <MapPin className="h-4 w-4" />
                  ADDRESS
                </div>
                <p className="text-sm leading-relaxed text-zinc-200">
                  {EVENT_CONFIG.venue.fullAddress}
                </p>
                <p className="mt-2 font-mono text-[11px] text-zinc-500">
                  {EVENT_CONFIG.venue.coordinates}
                </p>
              </div>

              <div className="border border-white/15 bg-[#090a0f]/90 p-5 backdrop-blur-md">
                <div className="mb-2 flex items-center gap-2 font-mono text-[11px] tracking-[0.2em] text-[#ccff00]">
                  <Clock className="h-4 w-4" />
                  DATE &amp; ENTRY
                </div>
                <p className="text-sm font-semibold text-white">
                  {EVENT_CONFIG.dateDisplay}
                </p>
                <p className="mt-1 font-mono text-xs text-zinc-300">
                  {EVENT_CONFIG.venue.doorsOpen}
                </p>
                <p className="mt-2 flex items-center gap-1.5 font-mono text-[11px] text-zinc-500">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#3b82f6]" />
                  18+ STRICTLY • SINGLE-SCAN QR
                </p>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href={EVENT_CONFIG.venue.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="clip-y2k inline-flex items-center gap-2 bg-[#ccff00] px-6 py-3.5 font-mono text-xs font-bold tracking-[0.18em] text-[#050507] transition-all hover:bg-white hover:shadow-[0_0_24px_rgba(204,255,0,0.4)]"
              >
                <Navigation className="h-4 w-4" />
                OPEN GOOGLE MAPS DIRECTIONS
              </a>
              <a
                href="#tickets"
                className="inline-flex items-center gap-2 border border-white/25 bg-black/70 px-6 py-3.5 font-mono text-xs font-bold tracking-[0.18em] text-white transition-colors hover:border-[#ccff00] hover:text-[#ccff00]"
              >
                RESERVE YOUR PASS
              </a>
            </div>
          </div>

          {/* Right: Night Run-of-Show Timeline */}
          <div className="chrome-panel p-6 sm:p-8 lg:col-span-5">
            <div className="mb-5 flex items-center justify-between border-b border-white/10 pb-3">
              <span className="font-mono text-xs font-bold tracking-[0.22em] text-white">
                NIGHT SCHEDULE
              </span>
              <span className="font-mono text-[10px] tracking-[0.2em] text-[#ccff00]">
                29 DEC // GMT
              </span>
            </div>

            <div className="space-y-5">
              {VENUE_TIMELINE.map((slot, idx) => (
                <div key={slot.time} className="relative flex gap-4">
                  <div className="flex flex-col items-center">
                    <span
                      className={`mt-1 h-2.5 w-2.5 shrink-0 ${
                        idx === VENUE_TIMELINE.length - 1
                          ? "bg-[#ccff00] shadow-[0_0_12px_#ccff00]"
                          : "border border-white/50 bg-[#050507]"
                      }`}
                    />
                    {idx < VENUE_TIMELINE.length - 1 && (
                      <span className="mt-1 h-full w-px bg-white/15" />
                    )}
                  </div>
                  <div className="pb-1">
                    <div className="font-mono text-xs font-bold tracking-[0.16em] text-[#ccff00]">
                      {slot.time}
                    </div>
                    <div className="mt-0.5 text-sm font-bold text-white">
                      {slot.label}
                    </div>
                    <div className="mt-0.5 font-mono text-[11px] text-zinc-400">
                      {slot.detail}
                    </div>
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
