import { describe, expect, it } from 'vitest'
import { countDecimals, parseNumber, sanitizeNumericInput } from './parse'

describe('sanitizeNumericInput', () => {
  it.each([
    ['plain text', ''],
    ['₹ 5,00,000.50', '500000.50'],
    ['Rate: 8.9%', '8.9'],
    ['60 months', '60'],
    ['−8.9%', '-8.9'],
    ['2.5 months', '2.5'],
  ])('cleans %j to %j', (raw, expected) => {
    expect(sanitizeNumericInput(raw)).toBe(expected)
  })
})

describe('parseNumber', () => {
  it('parses plain integers and decimals', () => {
    expect(parseNumber('42')).toBe(42)
    expect(parseNumber('8.5')).toBe(8.5)
    expect(parseNumber('.5')).toBe(0.5)
    expect(parseNumber('7.')).toBe(7)
  })

  it('ignores surrounding spaces', () => {
    expect(parseNumber('  2500 ')).toBe(2500)
  })

  it('keeps the sign so validation can report negatives clearly', () => {
    expect(parseNumber('-3')).toBe(-3)
  })

  it('rejects a number too long to represent', () => {
    expect(parseNumber('9'.repeat(400))).toBeNull()
  })

  // The input filter strips commas, so parseNumber never needs to accept them.
  it.each(['', '   ', 'abc', '12abc', '1 2', '10,00,000', '1e5', '0x10', 'Infinity', 'NaN', '1.2.3', '-', '.', '+5', '₹500'])(
    'returns null for %j',
    (raw) => {
      expect(parseNumber(raw)).toBeNull()
    },
  )
})

describe('countDecimals', () => {
  it.each([
    ['10', 0],
    ['10.', 0],
    ['8.5', 1],
    ['8.50', 2],
    ['8.125', 3],
    ['1000000.25', 2],
  ])('%j has %d decimal places', (raw, expected) => {
    expect(countDecimals(raw)).toBe(expected)
  })
})
