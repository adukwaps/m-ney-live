interface MarqueeBannerProps {
  text: string;
  variant?: "acid" | "obsidian";
  reverse?: boolean;
}

export function MarqueeBanner({
  text,
  variant = "acid",
  reverse = false,
}: MarqueeBannerProps) {
  const repeated = Array.from({ length: 8 }, () => text).join("");
  const isAcid = variant === "acid";

  return (
    <div
      className={`marquee-wrapper relative overflow-hidden border-y py-3 select-none ${
        isAcid
          ? "border-[#ccff00] bg-[#ccff00] text-[#050507]"
          : "border-white/15 bg-[#0a0b10] text-zinc-200"
      }`}
      aria-hidden="true"
    >
      <div className={reverse ? "marquee-track-slow" : "marquee-track"}>
        <span className="whitespace-nowrap pr-4 font-mono text-xs font-bold tracking-[0.24em] sm:text-sm">
          {repeated}
        </span>
        <span className="whitespace-nowrap pr-4 font-mono text-xs font-bold tracking-[0.24em] sm:text-sm">
          {repeated}
        </span>
      </div>
    </div>
  );
}
