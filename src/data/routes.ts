import type { Route } from "../types/route";

export const ORIGIN = "Uyo Main Terminal";

export const TERMINAL = {
  name: ORIGIN,
  address: "Goodluck Jonathan Boulevard, Ikot Ekpe Offot, Uyo, Akwa Ibom State",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(
      "Uyo Main Terminal, Goodluck Jonathan Boulevard, Ikot Ekpe Offot, Uyo, Akwa Ibom State",
    ),
};

/** Sanga fee per transaction, always shown separate from the fare. */
export const FEE = 50;

/*
  Initial route-data reference from Freedom's brief (1 Jan 2027).
  Reference fares only — verify against the latest official transport
  authority information before treating as production truth.
  Codes 021, 022, 027 and 029 are absent from the reference list and
  are deliberately not invented here.
*/
const R = (
  code: string,
  destination: string,
  fare: number,
  extra: Partial<Route> = {},
): Route => ({
  id: code,
  code,
  destination,
  lga: destination,
  fare,
  origin: ORIGIN,
  status: "active",
  terminal: ORIGIN,
  ...extra,
});

export const ROUTES: Route[] = [
  R("001", "Nsit Ubium", 1000),
  R("002", "Nsit Ibom", 1000),
  R("003", "Ibesikpo Asutan", 400),
  R("004", "Ikot Ekpene", 500, {
    description: "The raffia city, north-west of Uyo.",
  }),
  R("005", "Essien Udim", 750),
  R("006", "Ikono", 1500),
  R("007", "Obot Akara", 1400),
  R("008", "Ini", 2000),
  R("009", "Nsit Atai", 750),
  R("010", "Okobo", 1000),
  R("011", "Oron", 1500, {
    description: "Coastal town on the Cross River estuary.",
  }),
  R("012", "Udung Uko", 1500),
  R("013", "Urue Offong/Oruko", 1500),
  R("014", "Mbo", 2000),
  R("015", "Abak", 400, {
    description: "A short hop west of Uyo.",
  }),
  R("016", "Ukanafun", 2000),
  R("017", "Etim Ekpo", 1200),
  R("018", "Ika", 1500),
  R("019", "Mkpat Enin", 2000),
  R("020", "Oruk Anam", 2500),
  R("023", "Eket", 1200, {
    description: "Oil city in the south of the state.",
  }),
  R("024", "Esit Eket", 1500),
  R("025", "Ibeno", 1500),
  R("026", "Etinan", 750),
  R("028", "Itu", 500),
  R("030", "Uruan", 400),
  R("031", "Victor Attah Airport", 5000, {
    lga: "Uyo",
    description: "The state airport, for flights in and out of Akwa Ibom.",
  }),
  R("032", "UNIUYO Main Campus", 300, {
    lga: "Uyo",
    description: "University of Uyo main campus, Nwaniba Road.",
  }),
];

export const routeById = (id: string) => ROUTES.find((r) => r.id === id);

/** Destinations shown first on the homepage. */
export const POPULAR_IDS = ["032", "004", "023", "011", "015", "031"];
