export const EVENT_CONFIG = {
  name: "M$NEY Live in Accra",
  shortName: "M$NEY",
  subtitle: "Y2K Live Concert & Rave",
  headliner: "Asake",
  eventType: "Concert / Rave",
  dateIso: "2026-12-29T20:00:00Z",
  dateDisplay: "December 29, 2026",
  timeDisplay: "8:00 PM GMT",
  dateShort: "29 DEC 2026",
  venue: {
    name: "El Wak Sports Stadium",
    district: "East Cantonments",
    city: "Accra, Ghana",
    fullAddress: "El Wak Sports Stadium, Liberation Rd, East Cantonments, Accra, Ghana",
    coordinates: "5.5913° N, 0.1670° W",
    doorsOpen: "Doors open 8:00 PM GMT",
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=El+Wak+Sports+Stadium+East+Cantonments+Accra+Ghana",
  },
  currency: "GHS",
  supportEmail: "support@msneyliveaccra.com",
  supportPhone: "+233 30 000 2026",
  marqueeText: "M$NEY LIVE IN ACCRA /// ASAKE /// 29 DEC 2026 /// EL WAK STADIUM /// ",
  socials: [
    { label: "Instagram", href: "https://instagram.com", handle: "@msneyliveaccra" },
    { label: "X / Twitter", href: "https://x.com", handle: "@msneyliveaccra" },
    { label: "TikTok", href: "https://tiktok.com", handle: "@msneyliveaccra" },
    { label: "YouTube", href: "https://youtube.com", handle: "M$NEY Live" },
  ],
  maxTicketsPerTier: 10,
  maxTicketsPerOrder: 20,
} as const;

/**
 * Swap any image by placing your file in /public/images/
 * and updating its path here if the extension changes.
 */
export const EVENT_ASSETS = {
  logo: "/images/logo.svg",
  asakeHero: "/images/asake-hero.jpg",
  galleryOne: "/images/gallery-1.jpg",
  galleryTwo: "/images/gallery-2.jpg",
  venueBg: "/images/venue-bg.svg",
} as const;

export const EVENT_FAQS = [
  {
    q: "What is the age limit for M$NEY Live in Accra?",
    a: "This is an 18+ concert and rave experience. Valid government-issued photo ID (Ghana Card, Passport, or Driver's License) may be requested at the El Wak Sports Stadium gates alongside your digital QR pass.",
  },
  {
    q: "How do I pay with MTN MoMo, Telecel Cash, or AirtelTigo Money?",
    a: "Select your ticket tier(s), enter your Ghana phone number (+233), and click Proceed to Payment. Inside the secure Paystack checkout window, choose Mobile Money, select your network (MTN, Telecel, or AirtelTigo), and approve the prompt on your phone. Visa and Mastercard payments are also supported.",
  },
  {
    q: "Where will I receive my QR code tickets?",
    a: "Immediately after Paystack confirms your payment, you are redirected to your personalized digital ticket page where you can view and download every pass as a high-resolution PNG for offline gate scanning. A styled confirmation email with all embedded QR tickets is also sent to your inbox.",
  },
  {
    q: "Is re-entry allowed once I enter El Wak Sports Stadium?",
    a: "No re-entry is permitted once your QR ticket is scanned and checked in at the gate. Each cryptographic ticket code is single-use and locked immediately upon entry to prevent duplicate scans.",
  },
  {
    q: "What if I lose signal at the stadium gate?",
    a: "We strongly recommend tapping \"Download / Save Ticket\" on your confirmation page before heading to East Cantonments, or keeping your confirmation email saved offline. Turn your phone brightness up when approaching the scanner.",
  },
  {
    q: "What items are prohibited inside the venue?",
    a: "Professional DSLR cameras, outside food or drinks, glass bottles, sharp objects, drones, and unauthorized commercial filming rigs are prohibited. Small cross-body bags and clear pouches are allowed and subject to security screening.",
  },
] as const;

export const VENUE_TIMELINE = [
  { time: "18:30 GMT", label: "Security & Outer Perimeter Opens", detail: "Diamond & VIP lanes staged" },
  { time: "20:00 GMT", label: "Doors Open // Warm-Up Rave", detail: "Resident Accra DJs & light show" },
  { time: "22:30 GMT", label: "Support Acts & Special Guests", detail: "High-energy live sets" },
  { time: "00:00 GMT", label: "ASAKE — M$NEY Headline Set", detail: "Full stadium production" },
] as const;
