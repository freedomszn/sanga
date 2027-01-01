# Sanga design research — component by component (1 Jan 2027)

Rule (Freedom): for every feature/page/component, research extensively first
(Dribbble, Framer, Behance, design libraries, best-in-class booking products),
pick the very best pattern, then implement intentionally. No random assembly.

Access notes: Dribbble/Behance fetched as text descriptions (images not
measurable via text fetch — no dimensions invented from them). Trainline/Omio
fetched as help/SEO text, used for flow logic. Framer templates fetched as
marketplace descriptions. Measured specs come from sources publishing tokens
(FlixBus design doc, Airbnb brand doc, Design Lounge, Magic UI, Cult UI, Motion).

## 1. Hero + journey search
References:
- FlixBus design system — https://www.uiskillbook.com/design-md/flixbus
  Form is first thing on page; one brand colour; plain type; hover/pressed as
  6%/12% black overlay layers; one focus recipe. Lesson: form is the hero.
- Design Lounge marketplace search hero — https://www.designlounge.live/p/hero-search-marketplace
  Warm sand paper, Schibsted Grotesk, caps eyebrow, one italic accent word,
  search bar with caps field labels, bottom-sheet popovers on mobile.
- Luvora (Behance) — https://www.behance.net/gallery/259176957/Luvora-Hotel-Booking-Website-Concept
  and Marwa (Framer) — https://www.framer.com/marketplace/templates/marwa/
  Photo-first holiday heroes: borrow warmth, reject full-bleed photo pushing
  the form down for a city bus.
- Omio — https://www.omio.com/journey-planner · Trainline — https://www.thetrainline.com/journey-planner
  Step 1 = departure + arrival + date; place names accepted, not just stations.
Chosen: editorial paper hero, form-first. Headline one accent word, bus photo
as a contained visual (not full-bleed), white search card with always-visible
caps labels, swap button, popular-route chips (one tap fills From+To), green
Search CTA (red reserved for urgency/errors), overlay-layer states, 180ms
popover motion, nothing animates on load. No invented live times/availability.

## 2. Navigation desktop + mobile
References:
- Airbnb — https://brands.nickharty.com/airbnb
  80px header, one loud colour held back; mobile bottom bar 64px, icon+label,
  active = brand colour + weight.
- Magic UI Dock — https://magicui.design/docs/components/dock ·
  Aceternity Floating Dock — https://shadcn-explorer.inaridiy.com/c/aceternity/floating-dock ·
  React Bits — https://reactbits.dev/c/components
  Magnification docks rejected (hover toys, icon-only fails dummy-proof);
  borrow only the sliding active indicator.
- Dribbble travel app — https://dribbble.com/shots/27155244-Modern-Travel-App-UI-Explore-the-World ·
  bottom-nav practice — https://www.originux.com/resources/blog/mobile-bottom-navigation-design-best-practices-examples
  3-5 tabs, icon+label, >=48px targets, safe areas.
Chosen: quiet sticky desktop bar, active = green text + underline; mobile
labelled bottom bar with icons, sliding green-tint active pill, safe-area,
content clearance. No dock, no FAB, no icon-only.

## 3. Destination / route cards
References:
- Airbnb card anatomy — https://brands.nickharty.com/airbnb
  No border/shadow clutter, one primary number, tabular figures, hierarchy by
  weight and grey.
- Dribbble destination cards — https://dribbble.com/shots/27155244-Modern-Travel-App-UI-Explore-the-World ·
  https://dribbble.com/shots/27424295-Camping-Mobile-App-UI · Marwa — https://www.framer.com/marketplace/templates/marwa/
  Photo-postcard pattern rejected for routes: user compares route/fare.
- Cult UI Shift Card — https://shadcn-explorer.inaridiy.com/c/cult-ui/shift-card ·
  booking-card checklist — https://dpopstudio.co/blog/travel-booking-ux-checklist-flight-hotel-search-ai-trip-planner
  Hover-reveal rejected (keyboard/touch); ~5 facts at rest, one primary number.
Chosen: route cards, fixed field order (route line, meta, fare + action),
whole card tappable, tabular fare, real-status badges only, hover lift -2px.

## 4. Route directory
References:
- Trainline/Omio comparison — https://jandesigns.framer.website/relo
  Aggregator filter complexity rejected; small network needs recognition.
- Anywhen (Framer) — https://www.framer.com/marketplace/templates/anywhen/
  Search + results same surface, decision facts on the row.
- Bus Ticket App study — https://shchilkin.dev/design-lab/studies/bus-ticket-app/
  Boarding facts matter more than decorative cards.
- RouteMate (Dribbble, anti-pattern) — https://dribbble.com/shots/27139945--RouteMate-Travel-Ticket-Booking-App-UI-Odoo-Theme
  Dark purple-gradient travel slop rejected.
- Buslink (Behance) — https://www.behance.net/gallery/241964123/Buslink-A-UXUI-Case-Study-for-Intercity-Bus-Travel
  Text-only fetch; no visual conclusions drawn.
Chosen: searchable paper timetable — hairline rows, destination strongest,
fare tabular right-aligned, search + fare chips on same surface, empty state
with clear action + popular destinations, no invented availability.

## 5. Booking flow
References:
- FlixBus redesign case study — https://conny.framer.website/flixbus
  "One step. One clear decision." Premium from spacing/type, not decoration.
- FlixBus booking — https://www.flixbus.com/service/book-bus-ticket
- React Bits Stepper — https://reactbits.dev/components/stepper ·
  Cult UI Onboarding — https://www.cult-ui.com/docs/components/onboarding
  Borrow gliding indicator mechanics, not SaaS stepper costume.
- Checkout trust — https://www.inspireca.design/blog/best-checkout-page-design-examples
  Total visible before payment details; no surprise fee; guest first.
- Aceternity Multi Step Loader — https://ui.aceternity.com/components/multi-step-loader
  Only for real named states; no theatrical fake loading.
Chosen: Journey -> Passenger -> Review -> Done, "Step n of 4" + progress
track, one column <=560px, labels above fields, 52-56px inputs, fare split
always visible, sticky action on mobile, honest prototype state throughout.

## 6. Ticket
References:
- Bus Ticket studies — https://shchilkin.dev/design-lab/studies/bus-ticket/ ·
  https://shchilkin.dev/design-lab/studies/bus-ticket-app/
  Live mark, short-code fallback, used-state tear; reject QR hidden behind flip.
- Wallet pass guidelines — https://walletpassbuilder.com/guides/wallet-pass-best-practices
  One job, door value most prominent, short front text, strong contrast.
- Receipt ephemera — https://claude-design-skills.convoke.software/styles/receipt-ephemera ·
  boarding pass — https://webdevpuneet.com/ui-snippets/boarding-pass/
  Perforation, notches, dotted leaders, oversized route, stamp for state.
Chosen: one-surface paper ticket, deep-green header band, route/date largest,
perforation + notches, QR >=176px with quiet zone + reference beneath,
prototype stamp, fare below perforation. No flip, no tilt.

## 7. FAQ
References:
- Modeinspect minimal accordion — https://kage.design/component/modeinspect-faq
  Warm neutral, hairline rules, circular plus, 180-260ms.
- Aceternity FAQ accordion — https://ui.aceternity.com/blocks/faqs/frequently-asked-questions-with-accordion
  Heading column + accordion column, one open, whole row clickable.
- Behance FAQ — https://www.behance.net/gallery/254229941/FAQ-Section-UI-Automotive-Dealership-Website ·
  Dribbble Seashi — https://dribbble.com/shots/27127955-Seashi-Travel-Landing-Page-UX-UI-Design ·
  Framer Sound FAQ (sound rejected) — https://www.framer.com/marketplace/components/sound-faq-accordion/
Chosen: editorial hairline accordion, real buttons, aria-expanded, one open,
first open, plus->minus morph 200ms, open 240ms / close 180ms.

## 8. Footer
References:
- Framer dark multi-column footer — https://kage.design/component/framer-footer
  Three zones; density reduced to Sanga's real links.
- Framer Footer Section — https://www.framer.com/marketplace/components/footer-section/ ·
  Aceternity Footer With Big Text — https://ui.aceternity.com/blocks/footers/footer-with-big-text
  Bleeding oversized wordmark as signature; reject pulse/social/5 columns.
- Awwwards footer gallery — https://www.awwwards.com/websites/footer-design/?page=1 ·
  Abduzeedo taxonomy — https://abduzeedo.com/node/89055 ·
  Dribbble footer search — https://dribbble.com/search/footer
Chosen: deep-green closing block, one booking prompt, <=3 link groups,
utility line, static oversized SANGA bleeding off bottom, aria-hidden.

## 9. Micro-animation
References:
- Motion gestures — https://motion.dev/docs/react-gestures ·
  scroll — https://motion.dev/docs/react-scroll-animations ·
  AnimatePresence — https://motion.dev/docs/react-animate-presence ·
  accessibility — https://motion.dev/docs/react-accessibility
- Magic UI Blur Fade — https://v3.magicui.design/docs/components/blur-fade
  (blur reduced for readability/low-end phones)
- React Bits Split Text — https://www.reactbits.dev/text-animations/split-text
  (headline words only, if at all)
- Cult UI Expandable — https://www.cult-ui.com/docs/components/expandable
  (state continuity, not card costume)
Chosen tokens: hover 120-160ms, press scale .98 100ms, accordion 240/180ms,
page enter 240ms / exit 140ms, reveal y12 560ms once, springs stiffness
320/damping 32 no bounce, MotionConfig reducedMotion="user", hover gated to
fine pointers, no magnetic/spotlight/tilt/marquee.

## Cross-component rules
Labels always visible; tap targets >=48px; no invented live data; one primary
action per screen; red means urgency/error/stamp only; tabular numerals for
fares/times/codes; states (empty/loading/error/success) designed, not added.

## Round 2 — Pinterest, Mobbin, Awwwards, Godly, Behance, Dribbble (1 Jan 2027)

Honest access limits: Pinterest returned pin/idea titles and descriptions
only, no inspectable screens. Mobbin public pages returned flow names, tags
and readable glossary pages; screenshots were not visually inspected.
Behance/Dribbble returned project copy and shot titles only (screens are
images). No pins, screens, dimensions or specs are invented below.

- [Mobbin booking flows](https://mobbin.com/explore/mobile/flows/booking-reserving),
  [checkout screens](https://mobbin.com/explore/mobile/screens/checkout):
  named sequence, visible progress, total incl. fee in the sticky action.
  Applied: confirm button now carries the total.
- [Mobbin tab bar](https://mobbin.com/glossary/tab-bar): max five, labelled,
  never icon-only. Kept: five labelled bottom tabs, larger labels.
- [Mobbin empty state](https://mobbin.com/glossary/empty-state) and
  [skeleton](https://mobbin.com/glossary/skeleton): context + guidance + one
  action; skeletons mimic final layout, never flash for instant loads.
  Applied: designed no-bookings / no-match / no-direct-bus states with one
  next action; search loading keeps the query in words with paper-tone
  skeleton rows.
- [Pinterest bus app ideas](https://www.pinterest.com/ideas/bus-app/916440552002/):
  mood index only, not evidence; no marketplace/tracking language imported.
- [White Desert, Awwwards SOTD analysis](https://www.creerjournal.com/stories/white-desert-antarctica-in-two-colours):
  two-colour discipline, bracketed place codes. Applied: [code] field-note
  on cards, directory rows and the route strip.
- [Citymapper analysis](https://designbycurio.com/learn/citymapper-2011):
  chained route strip, one green, colour for identity only. Applied:
  origin—line—[code]—line—destination strip in search result and empty
  tickets; red stays status-only.
- [Travelshift](https://www.awwwards.com/sites/travelshift),
  [Niarra](https://www.awwwards.com/sites/niarra-travel),
  [Land-book travel](https://land-book.com/?industry=travel),
  [Godly/Recent note](https://uidiscovery.com/alternatives/godly):
  restraint and motion references only; horizontal nav, hover-mask and
  gallery identity rejected for urgent repeat booking.
- [KSRTC redesign](https://www.behance.net/gallery/254379249/KSRTC-Bus-Booking-App-UIUX-Redesign),
  [Rail Sheba](https://www.behance.net/gallery/259657001/Rail-Sheba-Train-Ticket-App-UIUX-Case-Study),
  [NJ Transit](https://www.behance.net/gallery/162843469/App-redesign-(NJ-Transit)):
  one decision per screen, designed failure path, labelled nav cap,
  summary before commitment. Already the Sanga flow; failure/empty paths
  now designed to match.
- [Dribbble buses tag](https://dribbble.com/tags/buses): browsing list only;
  popularity is not usability evidence.
