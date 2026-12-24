import type { Metadata, Viewport } from "next";
import { Unbounded, Syne, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { EVENT_CONFIG } from "@/config/event";

const unbounded = Unbounded({
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
  variable: "--font-unbounded",
  display: "swap",
});

const syne = Syne({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-syne",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${EVENT_CONFIG.name} — Headlined by ${EVENT_CONFIG.headliner}`,
  description: `Secure official QR tickets for ${EVENT_CONFIG.name}, headlined by ${EVENT_CONFIG.headliner} on ${EVENT_CONFIG.dateDisplay} at ${EVENT_CONFIG.venue.name}, ${EVENT_CONFIG.venue.district}, ${EVENT_CONFIG.venue.city}. Pay via MTN MoMo, Telecel Cash, AirtelTigo Money, or Card.`,
  openGraph: {
    title: `${EVENT_CONFIG.name} | ${EVENT_CONFIG.headliner}`,
    description: `${EVENT_CONFIG.dateDisplay} • ${EVENT_CONFIG.timeDisplay} • ${EVENT_CONFIG.venue.name}, Accra.`,
    type: "website",
    images: ["/images/asake-hero.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#050507",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${unbounded.variable} ${syne.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[#050507] text-[#f4f4f6] antialiased selection:bg-[#ccff00] selection:text-[#050507]">
        {/* Global subtle scanlines & vignette */}
        <div
          aria-hidden="true"
          className="y2k-scanlines pointer-events-none fixed inset-0 z-50"
        />
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
