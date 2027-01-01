export const naira = (n: number): string => "₦" + n.toLocaleString("en-NG");

export function prettyDate(iso: string): string {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-NG", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** Plain counter: 01, 02, 03. No brackets, no serif. */
export const idx = (i: number): string => String(i + 1).padStart(2, "0");

export const pad2 = (v: number): string => String(v).padStart(2, "0");

export function makeRef(prefix: string): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 8; i++)
    s += chars[Math.floor(Math.random() * chars.length)];
  return prefix + s;
}
