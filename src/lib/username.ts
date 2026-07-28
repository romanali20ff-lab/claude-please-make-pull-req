export const USERNAME_RE = /^[a-z0-9_]{3,20}$/

export function cleanUsername(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace('@', '')
    .replace(/[^a-z0-9_]/g, '')
    .slice(0, 20)
}

export function isValidUsername(raw: string): boolean {
  return USERNAME_RE.test(raw)
}
