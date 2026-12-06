/**
 * Removes everything except digits, "." and "-" from typed or pasted text.
 * The sign and decimal point are kept on purpose, so validation can explain
 * what's wrong ("cannot be negative", "must be a whole number") instead of
 * silently changing the value.
 */
export function sanitizeNumericInput(raw: string): string {
  return raw.replaceAll('−', '-').replace(/[^\d.-]/g, '')
}

/**
 * Converts field text to a number, or null if it isn't a plain decimal number.
 * The regex rejects inputs Number() would accept, such as "", "1e5" and "0x10".
 */
export function parseNumber(raw: string): number | null {
  const text = raw.trim()
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(text)) return null

  // A very long string of digits passes the regex but overflows to Infinity.
  const value = Number(text)
  return Number.isFinite(value) ? value : null
}

export function countDecimals(raw: string): number {
  return raw.trim().split('.')[1]?.length ?? 0
}
