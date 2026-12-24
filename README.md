# M$NEY Live in Accra — Event Ticketing Platform

Full-stack Y2K-themed concert & rave ticketing web application for **M$NEY Live in Accra**, headlined by **Asake**, on **December 29, 2026 at 8:00 PM GMT** at **El Wak Sports Stadium** (East Cantonments, Accra, Ghana).

## Features

- **Y2K Neo-Retro Aesthetic:** Deep obsidian canvas, metallic chrome/silver typography (`Unbounded` + `Syne` + `JetBrains Mono`), acid-green & electric cobalt accents, subtle scanlines, kinetic marquee banners, chamfered buttons, and perforated glassmorphic ticket pass cards.
- **Live Countdown Timer:** Counts down in real time to `2026-12-29T20:00:00Z` and automatically switches to **DOORS OPEN / LIVE NOW** at zero.
- **Live Inventory & Sticky Order Bar:**
  - **Early Bird** — GHS 100 (`100 slots`)
  - **Regular** — GHS 150 (`2,500 slots`)
  - **VIP** — GHS 300 (`1,500 slots`)
  - **Diamond** — GHS 900 (`300 slots`)
  - Real-time slot bars, automatic `SOLD OUT` lock, `-` / `+` selectors, and sticky bottom checkout bar.
- **Secure Paystack Ghana Integration (`GHS`, amounts in pesewas × 100):**
  - Supports **MTN MoMo**, **Telecel Cash**, **AirtelTigo Money**, and **Cards** via `@paystack/inline-js`.
  - Server-side transaction initialization (`POST /api/paystack/initialize`) returning `access_code`, launched via `popup.resumeTransaction(accessCode)`.
  - Server-side verification via both `GET /api/paystack/verify` and `POST /api/paystack/webhook` with HMAC-SHA512 `x-paystack-signature` validation.
  - Idempotent transactional fulfillment preventing duplicate tickets or double inventory decrements.
- **Digital QR Ticket Pass (`/ticket/[reference]`):**
  - Generates a unique cryptographic ticket ID (`MNY-ACC-XXXX-XXXX`) and HMAC-signed QR code PNG for every ticket purchased.
  - One-click **Download / Save Ticket (PNG)** and **Print / Save PDF** for offline gate access.
  - Automatic styled HTML confirmation email with embedded QR codes via **Resend** or **Nodemailer SMTP**.
- **Staff Gate Scanner (`/scan`):**
  - Password-protected QR check-in console with live phone camera scanning (`html5-qrcode`), manual code lookup, live tier check-in counts, and atomic duplicate-scan prevention (`VALID — VIP` vs `ALREADY USED` vs `INVALID`).

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env.local
# (Already created for local dev — add your Paystack & email keys)

# 3. Generate Prisma client, push SQLite schema, and seed the 4 ticket tiers
npm run db:setup

# 4. Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Environment Variables (`.env.local`)

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Defaults to `file:./dev.db` (SQLite). Switch to Postgres/Supabase URI for production. |
| `NEXT_PUBLIC_APP_URL` | Yes | App base URL (e.g. `http://localhost:3000` or your deployed domain). Used for Paystack callbacks & email links. |
| `NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY` | For payments | Paystack public key (`pk_test_...` for test mode, `pk_live_...` for production). |
| `PAYSTACK_SECRET_KEY` | For payments | Paystack secret key (`sk_test_...` or `sk_live_...`). Used server-side for initialize, verify, and webhook HMAC-SHA512 validation. |
| `TICKET_SIGNING_SECRET` | Recommended | Random secret used to HMAC-sign QR payloads. |
| `ADMIN_SCAN_PASSWORD` | Yes | Staff passcode for `/scan` (defaults to `ACCRA2026` locally — **change before launch**). |
| `SCAN_SESSION_SECRET` | Recommended | Random secret signing the `/scan` session cookie. |
| `RESEND_API_KEY` | Option A | Resend API key for HTML ticket confirmation emails. |
| `EMAIL_FROM` | Option A/B | Sender address, e.g. `M$NEY Live in Accra <tickets@yourdomain.com>`. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` | Option B | Nodemailer SMTP credentials (used automatically if `RESEND_API_KEY` is blank). |

---

## Paystack Test Mode & Webhook Setup

1. Create a Paystack account (Ghana) and copy your **Test Secret Key** and **Test Public Key** from **Settings → API Keys & Webhooks**.
2. Paste them into `.env.local`.
3. Add your webhook endpoint in Paystack Dashboard:
   - Production: `https://yourdomain.com/api/paystack/webhook`
   - Local testing: expose port `3000` via ngrok/Cloudflare Tunnel and set `<tunnel-url>/api/paystack/webhook`.
4. The checkout supports **Mobile Money (MTN MoMo, Telecel Cash, AirtelTigo Money)** and **Cards** in **GHS** (automatically converted to pesewas via `amountGhs * 100`).

---

## Switching from SQLite to PostgreSQL / Supabase

1. In `prisma/schema.prisma`, change `provider = "sqlite"` to `provider = "postgresql"`.
2. Set `DATABASE_URL` in your environment to your PostgreSQL/Supabase connection string.
3. Run:
   ```bash
   npx prisma generate
   npx prisma db push
   npm run db:seed
   ```

---

## Swapping Custom Images & Logos

All visual asset paths live in `src/config/event.ts` (`EVENT_ASSETS`) and point to `/public/images/`:

- `/public/images/asake-hero.jpg` — Full-screen hero portrait
- `/public/images/gallery-1.jpg` — Marble `M$NEY` spotlight visual
- `/public/images/gallery-2.jpg` — Polaroid Asake spotlight visual
- `/public/images/logo.svg` — Event wordmark (swap to `logo.png` in `src/config/event.ts`)
- `/public/images/venue-bg.svg` — El Wak Sports Stadium background (swap to `venue-bg.jpg` in `src/config/event.ts`)

---

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── paystack/initialize/route.ts   # Server-side Paystack init -> access_code
│   │   ├── paystack/verify/route.ts       # Server-side payment verify + fulfillment
│   │   ├── paystack/webhook/route.ts      # HMAC-SHA512 webhook fulfillment
│   │   ├── scan/auth/route.ts             # Staff login/logout + live gate stats
│   │   ├── scan/verify/route.ts           # Protected QR verification & check-in
│   │   ├── tickets/[reference]/route.ts   # Order & issued QR tickets lookup
│   │   └── tiers/route.ts                 # Live ticket inventory
│   ├── scan/page.tsx                      # Password-protected /scan console
│   ├── ticket/[reference]/page.tsx        # Digital QR pass confirmation & PNG download
│   ├── globals.css                        # Y2K theme, chrome gradients, marquees
│   ├── layout.tsx                         # Fonts (Unbounded, Syne, JetBrains Mono)
│   └── page.tsx                           # Main event landing page
├── components/                            # Modular Y2K UI components
├── config/event.ts                        # Centralized event metadata, FAQs, assets
├── lib/                                   # Prisma, Paystack, tickets/QR, email, auth
└── types/ticketing.ts                     # Shared DTO interfaces
prisma/
├── schema.prisma                          # TicketTier, Order, OrderItem, Ticket
└── seed.ts                                # Seeds Early Bird, Regular, VIP, Diamond
```
