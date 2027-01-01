/** cn helper expected by shadcn-registry components (no Tailwind here). */
export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}
