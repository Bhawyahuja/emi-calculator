import { describe, expect, it } from 'vitest'
import { formatINR, formatINRWithPaise } from './format'

describe('formatINR', () => {
  it('uses Indian lakh/crore digit grouping', () => {
    expect(formatINR(1_000)).toBe('₹1,000')
    expect(formatINR(1_000_000)).toBe('₹10,00,000')
    expect(formatINR(123_456_789)).toBe('₹12,34,56,789')
    expect(formatINR(24_000_000_000.5763)).toBe('₹24,00,00,00,001')
  })

  it('rounds to the nearest whole rupee', () => {
    expect(formatINR(9650.2165)).toBe('₹9,650')
    expect(formatINR(9650.5)).toBe('₹9,651')
    expect(formatINR(0.0083)).toBe('₹0')
  })
})

describe('formatINRWithPaise', () => {
  it('shows whole rupees without decimals', () => {
    expect(formatINRWithPaise(1_000_000)).toBe('₹10,00,000')
  })

  it('shows paise with two digits instead of rounding them away', () => {
    expect(formatINRWithPaise(1_000_000.5)).toBe('₹10,00,000.50')
    expect(formatINRWithPaise(2_500.75)).toBe('₹2,500.75')
  })
})
