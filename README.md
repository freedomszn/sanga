# Sanga

Ibom City Bus tickets by web and WhatsApp. A real booking app:
search departures from Uyo Main Terminal, hold your space for
10 minutes, pay, show your QR ticket at boarding. Only the money
is test for now, and the payment step says so. A ticket is space
on the bus, never a promised seat, until the agency confirms its
rule. The ₦50 Sanga fee is always shown separate from the fare.

Live: https://sangabus.pages.dev (Cloudflare Pages, auto-deploys
on push to main).

Design: Greenora system tailored to a bus terminal booking
product (Freedom, 1 Jan 2027). Deep green #0F2A1F panels and
footer, white/#F5F5F5 bands, grey cards, parenthesised lowercase
eyebrows, pill buttons and chips, radii 12/16-20/24, flat, Inter.
The bright green is tuned to #34C86B; Greenora's raw neon #41F241
was rejected as non-complementing.

## Stack

- Vite + React 19 + TypeScript (strict)
- `motion` — departure card expanding into hold/payment, view
  transitions, ticket reveal, FAQ and mobile menu
- `gsap` + ScrollTrigger — hero fade-rise and card reveals
- `lenis` — smooth scrolling

All animation respects `prefers-reduced-motion`.

## Run

```sh
npm install
npm run dev
```

Build: `npm run build`, preview the build: `npm run preview`.

## Structure

- `src/data/routes.ts` — routes, departures, types, spaces
- `src/components/` — Header/Footer, Hero search, DepartureRow,
  TicketStub
- `src/views/` — Book, My ticket / WhatsApp / Company
- `src/styles/tokens.css` — design tokens, the one place colour lives
- `src/index.css` — hand-written CSS, no framework
