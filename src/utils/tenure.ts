import type { TenureUnit } from '../types/loan'

/**
 * EMIs are monthly, so the calculation needs whole months. Years may have up to
 * 2 decimals and are rounded to the nearest month (1.5 → 18, 1.17 → 14); the form
 * shows the resulting month count so the rounding is visible.
 */
export function tenureToMonths(value: number, unit: TenureUnit): number {
  return unit === 'years' ? Math.round(value * 12) : value
}

/**
 * Whole months as years with at most 2 decimals: 240 → "20", 18 → "1.5", 14 → "1.17".
 *
 * Rounding to 2 decimals moves the value by at most 0.005 years (0.06 months),
 * so tenureToMonths() always gets the original month count back. That's what
 * keeps the duration unchanged when the user switches units back and forth.
 */
export function monthsToYearsText(months: number): string {
  return String(Number((months / 12).toFixed(2)))
}
