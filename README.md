# Sanga

Ibom City Bus tickets by web and WhatsApp. Search departures from
Uyo Main Terminal, hold your space for 10 minutes, pay, show your
QR ticket at boarding. Only the money is test for now, and the
payment step says so. A ticket is space on the bus, never a
promised seat. The ₦50 Sanga fee is always shown separate.

Live: https://sangabus.pages.dev (Cloudflare Pages, auto-deploys
on push to main).

## Design

Governing reference: Greenora (https://greenora.framer.website/),
studied from its live CSS on 1 Jan 2027. Layout and type only;
colour is the "Harbour" palette below (AKS white/orange/green
dropped 1 Jan 2027 — Freedom found it conflicting).

Greenora system, as measured: Geist 500 almost everywhere
(400/600 rare); headlines 58/46/36px at -.038em/104%; section
titles 44/36/28px at -.03em/114%; body 15-17px at -.01em/150%;
small text 13-15px; ink #050505; grey bands #f5f5f5; deep green
#0f2a1f panels; neon #41f241 pill CTA with a white arrow disc;
parenthesised lowercase eyebrows; sections padded 100px, gaps
40/60/100, container 1200px; grey/white cards, generous radii.

Sanga keeps that system; colour researched 1 Jan 2027 from
travel/booking palette sources: media.io travel palettes
("passport teal", "island ferry" — deep teal/navy + cream + sand
accent, https://www.media.io/color-palette/travel-color-palette.html),
Framer's elegant palettes (cool blues, earth tones,
https://www.framer.com/blog/10-elegant-color-palettes-for-websites/),
and UI palette collections pairing deep navy/teal with sand and a
warm accent (https://dev-guide-speedy.web.app/palettes).

Chosen palette, "Harbour": white ground #ffffff, sand band
#f4f1ea, ink #12212b, body #4b5560, line #e3ded2; primary deep
petrol #0e3446 (hero, footer, ticket, nav) with soft #e4edf0;
one accent, warm amber #e8a317 (actions and urgency only, ink
text on it), soft #fbf0d9, accent-ink #8a5a00 for small text,
accent-on-dark #f2b84b; error #b42318. Blue/amber are
complementary transport-signage hues — calm and trusted, nothing
floods, no neon. WCAG contrast: ink/white 16.4, body/white 7.6,
white/primary 13.1, ink/accent 7.6, accent-ink/accent-soft 5.2.
One font: Geist. Minimal content: search, departures, routes,
three steps. Nothing else competes with booking.

Libraries (React Bits, Magic UI, Aceternity, Cult UI, Motion
Primitives, motion.dev) are design inspiration sources;
`components.json` keeps their verified shadcn registries. Motion
(`motion` package) is used quietly only: gentle hero rise, smooth
departure expansion, view fade. Reduced motion respected.

## Stack

Vite + React 19 + TypeScript (strict), hand-written CSS with
tokens in `src/styles/tokens.css`, `motion` for quiet animation.

```sh
npm install
npm run dev
npm run build
```

## Structure

- `src/data/routes.ts` — routes, departures, types, spaces
- `src/components/` — Header/Footer, DepartureRow, TicketStub
- `src/views/` — Book, My ticket / WhatsApp / Company
