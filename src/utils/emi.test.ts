import { describe, expect, it } from 'vitest'
import { calculateEmi } from './emi'

// Expected values were computed independently with the same formula in Python.

describe('calculateEmi', () => {
  describe('normal loans', () => {
    it('calculates a home loan (₹10 lakh, 10%, 20 years)', () => {
      const result = calculateEmi({ principal: 1_000_000, annualRate: 10, tenureMonths: 240 })

      expect(result.emi).toBeCloseTo(9650.2165, 3)
      expect(result.totalPayable).toBeCloseTo(2_316_051.9482, 2)
      expect(result.totalInterest).toBeCloseTo(1_316_051.9482, 2)
    })

    it('keeps totals consistent: total payable = principal + interest = EMI × months', () => {
      const result = calculateEmi({ principal: 200_000, annualRate: 10.5, tenureMonths: 36 })

      expect(result.totalPayable).toBeCloseTo(result.emi * 36, 6)
      expect(result.totalPayable).toBeCloseTo(200_000 + result.totalInterest, 6)
    })
  })

  describe('decimal interest rates', () => {
    it.each([
      // [principal, rate, months, expected EMI, expected total interest]
      [500_000, 8.5, 60, 10_258.2657, 115_495.9398],
      [100_000, 8.75, 36, 3_168.3507, 14_060.626],
      [2_500_000, 7.35, 180, 22_962.7235, 1_633_290.2361],
      [750_000, 9.99, 84, 12_447.0131, 295_549.1043],
    ])('₹%d at %d%% for %d months', (principal, annualRate, tenureMonths, emi, interest) => {
      const result = calculateEmi({ principal, annualRate, tenureMonths })

      expect(result.emi).toBeCloseTo(emi, 3)
      expect(result.totalInterest).toBeCloseTo(interest, 2)
    })

    it('treats a very small rate (0.01%) as real interest, not as zero', () => {
      const result = calculateEmi({ principal: 10_000_000, annualRate: 0.01, tenureMonths: 12 })

      expect(result.emi).toBeCloseTo(833_378.4729, 3)
      expect(result.totalInterest).toBeCloseTo(541.6749, 3)
    })
  })

  describe('zero interest', () => {
    it('splits the principal evenly', () => {
      const result = calculateEmi({ principal: 120_000, annualRate: 0, tenureMonths: 12 })

      expect(result).toEqual({ emi: 10_000, totalPayable: 120_000, totalInterest: 0 })
    })

    it('returns exact totals even when the EMI is a repeating decimal', () => {
      const result = calculateEmi({ principal: 100_000, annualRate: 0, tenureMonths: 7 })

      expect(result.emi).toBeCloseTo(14_285.7142857, 6)
      expect(result.totalPayable).toBe(100_000)
      expect(result.totalInterest).toBe(0)
    })

    it('works for a large amount over the maximum tenure', () => {
      const result = calculateEmi({ principal: 1_000_000_000, annualRate: 0, tenureMonths: 600 })

      expect(result.emi).toBeCloseTo(1_666_666.6667, 3)
      expect(result.totalPayable).toBe(1_000_000_000)
    })
  })

  describe('short tenures', () => {
    it('charges exactly one month of interest for a 1-month loan', () => {
      const result = calculateEmi({ principal: 100_000, annualRate: 12, tenureMonths: 1 })

      expect(result.emi).toBeCloseTo(101_000, 6)
      expect(result.totalInterest).toBeCloseTo(1_000, 6)
    })

    it('handles a 3-month loan', () => {
      const result = calculateEmi({ principal: 100_000, annualRate: 12, tenureMonths: 3 })

      expect(result.emi).toBeCloseTo(34_002.2111, 3)
      expect(result.totalInterest).toBeCloseTo(2_006.6334, 3)
    })

    it('handles the smallest allowed loan at the highest rate for 1 month', () => {
      const result = calculateEmi({ principal: 1_000, annualRate: 50, tenureMonths: 1 })

      expect(result.emi).toBeCloseTo(1_041.6667, 3)
    })
  })

  describe('large loans and extreme limits', () => {
    it('handles ₹100 crore at 9% for 30 years', () => {
      const result = calculateEmi({ principal: 1_000_000_000, annualRate: 9, tenureMonths: 360 })

      expect(result.emi).toBeCloseTo(8_046_226.1694, 2)
      expect(result.totalPayable).toBeCloseTo(2_896_641_421.0012, 1)
    })

    it('stays finite and accurate at every maximum (₹100 crore, 50%, 600 months)', () => {
      const result = calculateEmi({ principal: 1_000_000_000, annualRate: 50, tenureMonths: 600 })

      expect(Number.isFinite(result.emi)).toBe(true)
      expect(result.emi).toBeCloseTo(41_666_666.6676, 2)
      expect(result.totalInterest).toBeCloseTo(24_000_000_000.5763, 0)
    })

    it('handles a small loan over a long tenure', () => {
      const result = calculateEmi({ principal: 1_000, annualRate: 10, tenureMonths: 600 })

      expect(result.emi).toBeCloseTo(8.3911, 4)
      expect(result.totalPayable).toBeCloseTo(5_034.6333, 3)
    })
  })

  describe('precision', () => {
    it('does not round: totals come from the unrounded EMI', () => {
      const result = calculateEmi({ principal: 1_000_000, annualRate: 10, tenureMonths: 240 })

      // The EMI has paise; rounding it first would make the total ₹51.95 too low.
      expect(Number.isInteger(result.emi)).toBe(false)
      expect(result.totalPayable).toBeCloseTo(result.emi * 240, 8)
      expect(Math.round(result.emi) * 240).toBe(2_316_000)
      expect(result.totalPayable - Math.round(result.emi) * 240).toBeCloseTo(51.9482, 3)
    })
  })

  describe('invalid inputs', () => {
    it.each([
      ['zero principal', { principal: 0, annualRate: 10, tenureMonths: 12 }],
      ['negative principal', { principal: -5_000, annualRate: 10, tenureMonths: 12 }],
      ['NaN principal', { principal: Number.NaN, annualRate: 10, tenureMonths: 12 }],
      ['infinite principal', { principal: Infinity, annualRate: 10, tenureMonths: 12 }],
      ['negative rate', { principal: 100_000, annualRate: -1, tenureMonths: 12 }],
      ['NaN rate', { principal: 100_000, annualRate: Number.NaN, tenureMonths: 12 }],
      ['infinite rate', { principal: 100_000, annualRate: Infinity, tenureMonths: 12 }],
      ['zero tenure', { principal: 100_000, annualRate: 10, tenureMonths: 0 }],
      ['negative tenure', { principal: 100_000, annualRate: 10, tenureMonths: -12 }],
      ['fractional tenure', { principal: 100_000, annualRate: 10, tenureMonths: 12.5 }],
      ['NaN tenure', { principal: 100_000, annualRate: 10, tenureMonths: Number.NaN }],
    ])('throws a RangeError for %s', (_label, input) => {
      expect(() => calculateEmi(input)).toThrow(RangeError)
    })
  })
})
