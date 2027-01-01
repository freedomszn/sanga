# Sanga

Bus journeys around Akwa Ibom. Understand the network first, then
book: Home, Explore routes (28 destinations), Book a journey,
My tickets, Travel information. Route/fare data is centralised in
`src/data/routes.ts` (reference fares, verify before travel).

Booking is an honest front-end prototype (Phase 1 + 2 of Freedom's
1 Jan 2027 brief): no simulated availability, no hold timers, no
payment claims. Prototype records live in the browser, are labelled
"not a confirmed ticket", and carry a real scannable QR encoding
the prototype reference. Backend, payments and genuine ticket
verification are Phase 3. The ₦50 Sanga fee is shown separate.

Live: https://sangabus.pages.dev (Cloudflare Pages, auto-deploys
on push to main).

## Design

Governing layout reference: Greenora (https://greenora.framer.website/),
studied from its live CSS on 1 Jan 2027 — proportions, spacing,
parenthesised lowercase eyebrows, pill CTA with arrow disc.
Minimal content: search, departures, routes, three steps.

Fonts (Freedom, 1 Jan 2027: "use schibsted and goo" — both):
Schibsted Grotesk for headlines/display (Interelle's verified
font: weight 400 dominant, 500 emphasis, tight tracking — it
carries the editorial voice at large sizes), Google Sans Flex
for body, UI, labels and buttons (rounder, friendlier at small
sizes, clearer in forms). Both loaded from Google Fonts;
Google Sans Flex is there since Nov 2025 under the SIL Open
Font License 1.1 (https://fonts.google.com/specimen/Google+Sans+Flex,
https://fonts.google.com/specimen/Schibsted+Grotesk).

Background (Freedom, 1 Jan 2027): a lightweight city-bus photo
with translucent panels over it. Photo by Markus Winkler on
Pexels (https://www.pexels.com/photo/photograph-of-people-in-a-bus-11262246/),
Pexels licence, free commercial use, attribution kept here.
Self-hosted WebP, responsive: `public/bus-1600.webp` 125 KB
(desktop hero), `public/bus-800.webp` 42 KB (mobile hero, ticket
stub, faint fixed page backdrop at 8% opacity). Hero headline
sits on a warm-paper wash over the photo; search and cards are
translucent white/paper with backdrop blur, so the bus shows
through softly while text stays on near-opaque surfaces.

Colour: sampled to complement the photo (cream bus, red livery,
green trees) — warm paper #fbf8f1 ground, band #f3efe4, ink
#1b2420, body #46524b; deep green primary #175c38 (nav, footer,
ticket); bus red accent #b4232a for actions and urgency only,
soft #fbeae9, accent-ink #8f1d22. WCAG contrast: ink/paper 15.0,
body/paper 7.7, white/primary 8.0, white/accent 6.5,
accent-ink/accent-soft 7.6, primary/primary-soft 6.9.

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
