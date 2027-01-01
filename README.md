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
studied from its live CSS on 1 Jan 2027, in Akwa Ibom State
colours (white / orange / green, minimal and complementary).

Greenora system, as measured: Geist 500 almost everywhere
(400/600 rare); headlines 58/46/36px at -.038em/104%; section
titles 44/36/28px at -.03em/114%; body 15-17px at -.01em/150%;
small text 13-15px; ink #050505; grey bands #f5f5f5; deep green
#0f2a1f panels; neon #41f241 pill CTA with a white arrow disc;
parenthesised lowercase eyebrows; sections padded 100px, gaps
40/60/100, container 1200px; grey/white cards, generous radii.

Sanga keeps that system and swaps neon for constrained transport
orange #c94a12. White ground, deep green hero/footer/ticket,
orange only on actions and urgency. One font: Geist. Minimal
content: search, departures, routes, three steps. Nothing else
competes with booking.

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
