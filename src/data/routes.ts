export interface Route {
  code: string;
  dest: string;
  short: string;
  fare: number;
  times: string[];
}

export interface Departure {
  time: string;
  left: number;
}

export interface Ticket {
  dest: string;
  time: string;
  fare: number;
  total: number;
  name: string;
  phone: string;
  bookingRef: string;
  ticketRef: string;
  method: "card" | "transfer";
}

export type View = "book" | "ticket" | "whatsapp" | "company";

/** Seeded test routes, same as the approved preview. Simulated only. */
export const ROUTES: Route[] = [
  { code: "032", dest: "UNIUYO Main Campus", short: "UNIUYO", fare: 300,
    times: ["05:25", "07:00", "12:00", "17:00", "19:30"] },
  { code: "023", dest: "Eket", short: "Eket", fare: 1200,
    times: ["06:26", "09:51", "14:15", "17:50"] },
  { code: "011", dest: "Oron", short: "Oron", fare: 1500,
    times: ["06:22", "09:47", "14:19", "17:46"] },
  { code: "004", dest: "Ikot Ekpene", short: "Ikot Ekpene", fare: 500,
    times: ["06:50", "10:07", "14:51", "18:15"] },
  { code: "015", dest: "Abak", short: "Abak", fare: 400,
    times: ["06:06", "10:00", "15:00", "18:59"] },
];

/** Sanga fee per transaction, always shown separate from the fare. */
export const FEE = 50;

/** Spaces on a bus in this simulation. A ticket is space, never a seat. */
export const CAPACITY = 27;

/** Deterministic simulated spaces left. Availability is simulated, TEST. */
export function spaces(routeIdx: number, day: number, timeIdx: number): number {
  let h = (routeIdx + 1) * 37 + day * 17 + timeIdx * 11;
  h = (h * 2654435761) % 97;
  if (h % 13 === 0) return 0;
  return 2 + (h % 24);
}

export interface NextDeparture {
  route: Route;
  time: string;
  when: Date;
  left: number;
}

export function nextDeparture(routeIdx: number): NextDeparture {
  const r = ROUTES[routeIdx];
  const now = new Date();
  for (let day = 0; day < 3; day++) {
    for (let i = 0; i < r.times.length; i++) {
      const [h, m] = r.times[i].split(":").map(Number);
      const when = new Date(now.getFullYear(), now.getMonth(),
        now.getDate() + day, h, m);
      const left = spaces(routeIdx, day, i);
      if (when > now && left > 0) return { route: r, time: r.times[i], when, left };
    }
  }
  return { route: r, time: r.times[0], when: new Date(now.getTime() + 864e5), left: 0 };
}
