const ENTITIES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }

/**
 * Escape text before putting it in an HTML string (the print views). Guest names
 * and listing titles are typed by other people, so unescaped they could run
 * scripts in the reader's session.
 */
export function escapeHtml(value: unknown): string {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ENTITIES[c])
}
