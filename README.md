# Sanga

Ibom City Bus tickets by web and WhatsApp. Simulated departures,
paper payment, TEST. A ticket is space on the bus, never a promised
seat, until the agency confirms its rule. The ₦50 Sanga fee is always
shown separate from the agency fare.

Design: numbering plus void, from Freedom's approved reading of
Interelle (1 Jan 2027). Warm Akwa Ibom paper, ink, hairlines, Inter
only, plain numbered index rows, underline links, square corners.
No cards, chips, pills, eyebrows, stats or FAQ.

## Stack

- Vite + React 19 + TypeScript (strict)
- `motion` — layout animation: departure row expanding into
  hold/payment, view transitions, ticket stub reveal, mobile menu
- `gsap` + ScrollTrigger — hero words-rise reveal and index rows
  rising once on scroll, with restraint
- `lenis` — smooth scrolling

All animation respects `prefers-reduced-motion`.

## Run

```sh
npm install
npm run dev
```

Build: `npm run build`, preview the build: `npm run preview`.

## Structure

- `src/data/routes.ts` — routes, departures, types, simulated spaces
- `src/components/` — Header/Footer, Hero, DepartureRow, TicketStub
- `src/views/` — Book, My ticket / WhatsApp / Company
- `src/styles/tokens.css` — design tokens, the one place colour lives
- `src/index.css` — hand-written CSS, no framework

## Palette note

Palette experiment 5 is still unpicked. `--accent` in
`src/styles/tokens.css` is the 5B burnt transport orange (#b84a12)
hypothesis, used only where it means something: live countdown,
low spaces, hold action/pay, hold clock. Swap it in that one file
and the whole app follows.
