import { SCHEDULE, type ScheduleRoute } from "../data/schedule";

/**
 * Journey engine. Real schedule data only.
 * Every stop is a pickup and a drop-off point, both directions.
 * Fare is flat per bus, wherever you board or alight.
 * No direct bus: two legs, changing at Uyo Main Terminal only,
 * at least 15 minutes to change. Coming-soon buses never offered.
 */

export const TERMINAL = "Uyo Main Terminal";

export const LINE_COLOURS: Record<string, string> = {
  Gold: "#b8860b", Purple: "#7b4ba8", Blue: "#2563eb", Brown: "#8b5a2b",
  Red: "#b4232a", Green: "#175c38", Pink: "#d1568a",
  "Light Blue": "#4aa3d8", Orange: "#e07b24", Silver: "#8a9299",
  "City Link Express": "#1b2420",
};

/** All 73 real stops. Terminal first, the rest alphabetical. */
export const ALL_STOPS: string[] = [
  TERMINAL,
  ...[...new Set(SCHEDULE.flatMap((r) => r.stops.map((s) => s.name)))]
    .filter((n) => n !== TERMINAL)
    .sort((a, b) => a.localeCompare(b)),
];

export interface Leg {
  bus: string;
  line: string;
  from: string;
  to: string;
  /** Minutes after midnight, at the pickup stop. Estimate. */
  dep: number;
  /** Minutes after midnight, at the drop-off stop. Estimate. */
  arr: number;
  fare: number;
}

export interface Journey {
  id: string;
  legs: Leg[];
  fare: number;
  dep: number;
  arr: number;
}

const toMins = (t: string): number => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

/** 398 -> "6:38 am". People read am/pm faster than 24-hour time. */
export function fmtMins(mins: number): string {
  const h = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
}

const operating = SCHEDULE.filter(
  (r): r is ScheduleRoute & { fare: number } =>
    !r.comingSoon && r.fare !== null,
);

/** Every direct bus ride from one stop to another, in time order. */
export function directLegs(from: string, to: string): Leg[] {
  if (from === to) return [];
  const legs: Leg[] = [];
  for (const r of operating) {
    const fi = r.stops.findIndex((s) => s.name === from);
    const ti = r.stops.findIndex((s) => s.name === to);
    if (fi < 0 || ti < 0) continue;
    // Outbound stop times when travelling away from Uyo,
    // inbound stop times when travelling back towards Uyo.
    const key = fi < ti ? "out" : "back";
    const pickups = r.stops[fi][key];
    const dropoffs = r.stops[ti][key];
    pickups.forEach((t, i) => {
      legs.push({
        bus: r.bus, line: r.line, from, to,
        dep: toMins(t), arr: toMins(dropoffs[i]), fare: r.fare,
      });
    });
  }
  return legs.sort((a, b) => a.dep - b.dep || a.fare - b.fare);
}

const asJourney = (legs: Leg[]): Journey => ({
  id: legs.map((l) => `${l.bus}-${l.dep}`).join("+"),
  legs,
  fare: legs.reduce((s, l) => s + l.fare, 0),
  dep: legs[0].dep,
  arr: legs[legs.length - 1].arr,
});

/**
 * Bookable journeys between two stops.
 * Direct when one bus serves both stops. Otherwise two legs
 * changing at Uyo Main Terminal, 15 minutes minimum to change.
 */
export function findJourneys(from: string, to: string): Journey[] {
  if (from === to) return [];
  const direct = directLegs(from, to);
  if (direct.length) return direct.map((l) => asJourney([l]));
  if (from === TERMINAL || to === TERMINAL) return [];

  const first = directLegs(from, TERMINAL);
  const second = directLegs(TERMINAL, to);
  const journeys: Journey[] = [];
  for (const a of first) {
    // Earliest second bus that still leaves time to change,
    // plus the next one, so there is a real choice.
    const options = second
      .filter((b) => b.dep >= a.arr + 15)
      .slice(0, 2);
    for (const b of options) journeys.push(asJourney([a, b]));
  }
  return journeys
    .sort((x, y) => x.dep - y.dep || x.fare - y.fare || x.arr - y.arr)
    .slice(0, 12);
}

/** A featured route by bus number, for the route cards. */
export function routeByBus(bus: string): ScheduleRoute | undefined {
  return SCHEDULE.find((r) => r.bus === bus);
}
