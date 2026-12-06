import type { LoanFormErrors, LoanFormValues, LoanInput, TenureUnit } from '../types/loan'
import { formatINR } from './format'
import { countDecimals, parseNumber } from './parse'
import { tenureToMonths } from './tenure'

/** Input constraints. Kept in one place so the UI hints and the rules can't drift apart. */
export const LIMITS = {
  minAmount: 1_000, // ₹1,000
  maxAmount: 1_000_000_000, // ₹100 crore
  amountDecimals: 2, // paise
  maxRate: 50, // % per year
  rateDecimals: 2, // e.g. 8.75%
  maxTenureMonths: 600, // 50 years
  yearsDecimals: 2, // e.g. 1.5 years
} as const

/** Returns an error message for the loan amount, or undefined if it is valid. */
export function validateAmount(raw: string): string | undefined {
  if (raw.trim() === '') return 'Enter a loan amount.'
  const amount = parseNumber(raw)
  if (amount === null) return 'Loan amount must be a number.'
  if (amount <= 0) return 'Loan amount must be greater than zero.'
  if (countDecimals(raw) > LIMITS.amountDecimals) {
    return 'Loan amount can have at most 2 decimal places.'
  }
  if (amount < LIMITS.minAmount) {
    return `Loan amount must be at least ${formatINR(LIMITS.minAmount)}.`
  }
  if (amount > LIMITS.maxAmount) return 'Loan amount cannot exceed ₹100 crore.'
  return undefined
}

/** Returns an error message for the annual interest rate, or undefined if it is valid. */
export function validateRate(raw: string): string | undefined {
  if (raw.trim() === '') return 'Enter an interest rate.'
  const rate = parseNumber(raw)
  if (rate === null) return 'Interest rate must be a number.'
  if (rate < 0) return 'Interest rate cannot be negative.'
  if (countDecimals(raw) > LIMITS.rateDecimals) {
    return 'Interest rate can have at most 2 decimal places.'
  }
  if (rate > LIMITS.maxRate) return `Interest rate cannot exceed ${LIMITS.maxRate}%.`
  return undefined
}

/** Returns an error message for the tenure in the given unit, or undefined if it is valid. */
export function validateTenure(raw: string, unit: TenureUnit): string | undefined {
  if (raw.trim() === '') return 'Enter a loan tenure.'
  const tenure = parseNumber(raw)
  if (tenure === null) return 'Tenure must be a number.'
  if (tenure <= 0) return 'Tenure must be greater than zero.'

  if (unit === 'months' && !Number.isInteger(tenure)) {
    return 'Tenure in months must be a whole number.'
  }
  if (unit === 'years' && countDecimals(raw) > LIMITS.yearsDecimals) {
    return 'Tenure in years can have at most 2 decimal places.'
  }

  // Compare years as typed (not the rounded months), so "50.01 years" is rejected.
  if (unit === 'years' && tenure > LIMITS.maxTenureMonths / 12) {
    return `Tenure cannot exceed ${LIMITS.maxTenureMonths / 12} years.`
  }
  if (unit === 'months' && tenure > LIMITS.maxTenureMonths) {
    return `Tenure cannot exceed ${LIMITS.maxTenureMonths} months.`
  }
  if (tenureToMonths(tenure, unit) < 1) return 'Tenure must be at least 1 month.'
  return undefined
}

/** Validates every field and returns a message per invalid field. */
export function validateLoanForm(values: LoanFormValues): LoanFormErrors {
  const errors: LoanFormErrors = {}

  const amount = validateAmount(values.amount)
  const rate = validateRate(values.rate)
  const tenure = validateTenure(values.tenure, values.tenureUnit)

  if (amount) errors.amount = amount
  if (rate) errors.rate = rate
  if (tenure) errors.tenure = tenure

  return errors
}

/**
 * Returns clean numeric input when the form is valid, otherwise null.
 * The UI uses null to decide "don't show any results".
 */
export function toLoanInput(values: LoanFormValues): LoanInput | null {
  if (Object.keys(validateLoanForm(values)).length > 0) return null

  // Safe to use `as number`: validation above guarantees these parse.
  return {
    principal: parseNumber(values.amount) as number,
    annualRate: parseNumber(values.rate) as number,
    tenureMonths: tenureToMonths(parseNumber(values.tenure) as number, values.tenureUnit),
  }
}
