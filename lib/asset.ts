/**
 * Pfad zu einer Datei aus /public, inklusive Unterpfad (z. B. auf github.io).
 * Für Links zwischen Seiten `next/link` nutzen – das ergänzt den Unterpfad selbst.
 */
export function asset(path: string): string {
  if (!path.startsWith("/")) return path;
  return `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
}
