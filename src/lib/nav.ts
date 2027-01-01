export type Page =
  | { name: "home" }
  | { name: "routes" }
  | { name: "route"; id: string }
  | { name: "book"; routeId?: string }
  | { name: "tickets" }
  | { name: "info" };

export type Go = (page: Page) => void;

export function pageToHash(page: Page): string {
  switch (page.name) {
    case "home":
      return "#/";
    case "routes":
      return "#/routes";
    case "route":
      return `#/routes/${page.id}`;
    case "book":
      return page.routeId ? `#/book/${page.routeId}` : "#/book";
    case "tickets":
      return "#/tickets";
    case "info":
      return "#/info";
  }
}

export function hashToPage(hash: string): Page {
  const parts = hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  if (parts[0] === "routes" && parts[1]) return { name: "route", id: parts[1] };
  if (parts[0] === "routes") return { name: "routes" };
  if (parts[0] === "book") return { name: "book", routeId: parts[1] };
  if (parts[0] === "tickets") return { name: "tickets" };
  if (parts[0] === "info") return { name: "info" };
  return { name: "home" };
}
