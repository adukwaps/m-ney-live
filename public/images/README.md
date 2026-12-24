# Image Assets (`/public/images/`)

Swap any file below with your own custom artwork without breaking the layout.
Asset paths are centralized in `src/config/event.ts` (`EVENT_ASSETS`).

| File | Current State | Recommended Size | Used In |
| --- | --- | --- | --- |
| `asake-hero.jpg` | Populated with your uploaded blue-lit Asake portrait | 1200×1600+ (portrait) | Full-screen Hero & Ticket Pass |
| `gallery-1.jpg` | Populated with your uploaded marble `M$NEY` bust | 1200×1200 (square) | Editorial Spotlight & Marquee Visuals |
| `gallery-2.jpg` | Populated with your uploaded Polaroid Asake portrait | 1200×1200 (square) | Artist Spotlight & Ticket Preview |
| `logo.svg` | Custom Y2K chrome wordmark SVG (swap to `logo.png` in `src/config/event.ts` if desired) | Transparent PNG or SVG, ~4:1 ratio | Navbar, Ticket Pass, Footer |
| `venue-bg.svg` | Stylized El Wak Sports Stadium wireframe radar (swap to `venue-bg.jpg` in `src/config/event.ts`) | 1600×900 (landscape) | Venue / Event Info section background |

To replace `logo.svg` with `logo.png` (or `venue-bg.svg` with `venue-bg.jpg`), drop the new file into this folder and update the matching path in `src/config/event.ts`.
