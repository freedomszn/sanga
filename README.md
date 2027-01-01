# Sanga

Ibom City Bus tickets by web and WhatsApp. A real booking app:
search departures from Uyo Main Terminal, hold your space for
10 minutes, pay, show your QR ticket at boarding. Only the money
is test for now, and the payment step says so. A ticket is space
on the bus, never a promised seat, until the agency confirms its
rule. The ₦50 Sanga fee is always shown separate from the fare.

Live: https://sangabus.pages.dev (Cloudflare Pages, auto-deploys
on push to main).

Design: Akwa Ibom State colours, constrained (Freedom, 1 Jan 2027).
Warm white #FDFBF7 carries the app, deep green #0E3B26 gives
structure and trust, refined transport orange #C94A12 is the single
accent for action, selection and urgency. Roughly 60-30-10, warm
neutrals, parenthesised lowercase eyebrows, pill buttons and chips,
radii 12/20/24, Inter. Colour lives in src/styles/tokens.css.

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

## Design libraries connected

`components.json` registers shadcn namespaces verified from each
library's official docs: `@react-bits`
(https://reactbits.dev/r/{name}.json), `@magicui`
(https://magicui.design/r/{name}.json), `@aceternity`
(https://ui.aceternity.com/registry/{name}.json), `@cult-ui`
(https://www.cult-ui.com/r/{name}.json) and `@motion-primitives`
(https://motion-primitives.com/c/{name}.json).

Pulled and adapted into `src/components/ui/` (hand-written CSS, AKS
tokens, no Tailwind): React Bits SplitFlapText + Magnet, Magic UI
Marquee, Aceternity MovingBorder, Cult UI ShiftCard. Motion
Primitives' registry blocks automated fetches (403), so no component
was pulled from it yet; the namespace is registered for the CLI.
