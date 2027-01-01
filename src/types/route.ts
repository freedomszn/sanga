export interface Route {
  id: string;
  code: string;
  destination: string;
  lga: string;
  /** Reference fare in naira, from the origin terminal. */
  fare: number;
  origin: string;
  status: "active" | "inactive";
  terminal?: string;
  description?: string;
}
