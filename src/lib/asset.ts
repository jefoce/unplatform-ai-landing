/**
 * Prefixes a public path with the configured site base.
 * Keeps one slash between the base and the path.
 */
export function asset(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '')
  return `${base}/${path.replace(/^\/+/, '')}`
}
