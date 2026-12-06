import { describe, expect, it } from 'vitest'
import { monthsToYearsText, tenureToMonths } from './tenure'

describe('tenureToMonths', () => {
  it('keeps months as months', () => {
    expect(tenureToMonths(18, 'months')).toBe(18)
  })

  it('converts years to months', () => {
    expect(tenureToMonths(20, 'years')).toBe(240)
    expect(tenureToMonths(1.5, 'years')).toBe(18)
    expect(tenureToMonths(0.25, 'years')).toBe(3)
  })

  it('rounds decimal years to the nearest whole month', () => {
    expect(tenureToMonths(1.17, 'years')).toBe(14) // 14.04
    expect(tenureToMonths(2.3, 'years')).toBe(28) // 27.6
  })
})

describe('monthsToYearsText', () => {
  it.each([
    [240, '20'],
    [18, '1.5'],
    [3, '0.25'],
    [14, '1.17'],
    [1, '0.08'],
    [600, '50'],
  ])('%d months → "%s" years', (months, expected) => {
    expect(monthsToYearsText(months)).toBe(expected)
  })
})

describe('switching units', () => {
  // The form converts months → years text → months when the user flips the toggle.
  it('keeps the exact month count for every allowed tenure (1–600 months)', () => {
    for (let months = 1; months <= 600; months++) {
      const yearsText = monthsToYearsText(months)
      expect(tenureToMonths(Number(yearsText), 'years')).toBe(months)
    }
  })
})
