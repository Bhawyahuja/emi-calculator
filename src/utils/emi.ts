import type { EmiResult, LoanInput } from '../types/loan'

/**
 * Reducing-balance EMI:
 *
 *   EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)
 *
 * P = principal, r = monthly rate (annual % / 12 / 100), n = months.
 * Results are not rounded here; rounding happens only when values are displayed.
 *
 * @throws RangeError if an input is outside the valid range.
 */
export function calculateEmi({ principal, annualRate, tenureMonths }: LoanInput): EmiResult {
  if (!Number.isFinite(principal) || principal <= 0) {
    throw new RangeError('Principal must be a finite number greater than zero.')
  }
  if (!Number.isFinite(annualRate) || annualRate < 0) {
    throw new RangeError('Annual interest rate must be a finite number and not negative.')
  }
  if (!Number.isInteger(tenureMonths) || tenureMonths <= 0) {
    throw new RangeError('Tenure must be a whole number of months greater than zero.')
  }

  const n = tenureMonths
  const r = annualRate / 12 / 100

  // At 0% the formula becomes 0 / 0, so split the principal evenly. The totals are
  // set directly because (P / n) × n can come back a fraction off in floating point.
  if (r === 0) {
    return { emi: principal / n, totalPayable: principal, totalInterest: 0 }
  }

  const growth = (1 + r) ** n
  const emi = (principal * r * growth) / (growth - 1)
  const totalPayable = emi * n

  return { emi, totalPayable, totalInterest: totalPayable - principal }
}
