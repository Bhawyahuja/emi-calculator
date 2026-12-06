import { describe, expect, it } from 'vitest'
import { getBreakdown } from './breakdown'
import { calculateEmi } from './emi'

function labelValue(label: string): number {
  return Number(label.replace('%', ''))
}

describe('getBreakdown', () => {
  it('gives exact shares for the bar widths', () => {
    const b = getBreakdown(1_000_000, 1_316_051.9482)

    expect(b.principalShare).toBeCloseTo(43.1769, 4)
    expect(b.interestShare).toBeCloseTo(56.8231, 4)
    expect(b.principalShare + b.interestShare).toBeCloseTo(100, 10)
  })

  it('formats labels with one decimal place', () => {
    const b = getBreakdown(1_000_000, 1_316_051.9482)

    expect(b.principalLabel).toBe('43.2%')
    expect(b.interestLabel).toBe('56.8%')
  })

  it('avoids 100.1% when both shares would round up on their own', () => {
    // 43.25% / 56.75%: rounding each separately gives 43.3% + 56.8% = 100.1%.
    const b = getBreakdown(43.25, 56.75)

    expect(labelValue(b.principalLabel) + labelValue(b.interestLabel)).toBeCloseTo(100, 10)
  })

  it('labels always add up to exactly 100.0% across many real loans', () => {
    for (const principal of [1_000, 99_999, 1_000_000, 7_777_777, 1_000_000_000]) {
      for (const annualRate of [0, 0.01, 6.5, 8.75, 12, 33.33, 50]) {
        for (const tenureMonths of [1, 7, 60, 240, 600]) {
          const { totalInterest } = calculateEmi({ principal, annualRate, tenureMonths })
          const b = getBreakdown(principal, totalInterest)
          if (b.interestLabel === '<0.1%') continue // covered by its own test

          const sum = labelValue(b.principalLabel) + labelValue(b.interestLabel)
          expect(sum).toBeCloseTo(100, 10)
        }
      }
    }
  })

  it('shows 100.0% / 0.0% for an interest-free loan', () => {
    const b = getBreakdown(120_000, 0)

    expect(b.principalLabel).toBe('100.0%')
    expect(b.interestLabel).toBe('0.0%')
    expect(b.interestShare).toBe(0)
  })

  it('does not show 0.0% for interest that is tiny but real', () => {
    const b = getBreakdown(1_000, 0.0083) // ₹1,000 at 0.01% for 1 month

    expect(b.interestLabel).toBe('<0.1%')
    expect(b.principalLabel).toBe('>99.9%')
  })
})
