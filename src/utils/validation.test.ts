import { describe, expect, it } from 'vitest'
import type { LoanFormValues } from '../types/loan'
import {
  toLoanInput,
  validateAmount,
  validateLoanForm,
  validateRate,
  validateTenure,
} from './validation'

const valid: LoanFormValues = {
  amount: '1000000',
  rate: '8.5',
  tenure: '20',
  tenureUnit: 'years',
}

describe('validateAmount', () => {
  it.each(['1000', '1000000', '2500000.50', '1000000000'])('accepts %j', (raw) => {
    expect(validateAmount(raw)).toBeUndefined()
  })

  it.each([
    ['', 'Enter a loan amount.'],
    ['   ', 'Enter a loan amount.'],
    ['ten lakh', 'Loan amount must be a number.'],
    ['1e6', 'Loan amount must be a number.'],
    ['0', 'Loan amount must be greater than zero.'],
    ['-100', 'Loan amount must be greater than zero.'],
    ['100000.555', 'Loan amount can have at most 2 decimal places.'],
    ['999', 'Loan amount must be at least ₹1,000.'],
    ['1000000000.01', 'Loan amount cannot exceed ₹100 crore.'],
  ])('rejects %j', (raw, message) => {
    expect(validateAmount(raw)).toBe(message)
  })
})

describe('validateRate', () => {
  it.each(['0', '0.01', '8.5', '8.75', '50'])('accepts %j', (raw) => {
    expect(validateRate(raw)).toBeUndefined()
  })

  it.each([
    ['', 'Enter an interest rate.'],
    ['8%', 'Interest rate must be a number.'],
    ['-1', 'Interest rate cannot be negative.'],
    ['8.125', 'Interest rate can have at most 2 decimal places.'],
    ['50.01', 'Interest rate cannot exceed 50%.'],
  ])('rejects %j', (raw, message) => {
    expect(validateRate(raw)).toBe(message)
  })
})

describe('validateTenure', () => {
  it.each([
    ['20', 'years'],
    ['1.5', 'years'],
    ['50', 'years'],
    ['1', 'months'],
    ['600', 'months'],
  ] as const)('accepts %j %s', (raw, unit) => {
    expect(validateTenure(raw, unit)).toBeUndefined()
  })

  it.each([
    ['', 'years', 'Enter a loan tenure.'],
    ['abc', 'years', 'Tenure must be a number.'],
    ['0', 'years', 'Tenure must be greater than zero.'],
    ['-5', 'months', 'Tenure must be greater than zero.'],
    ['2.5', 'months', 'Tenure in months must be a whole number.'],
    ['1.555', 'years', 'Tenure in years can have at most 2 decimal places.'],
    ['0.04', 'years', 'Tenure must be at least 1 month.'], // 0.48 months
    ['51', 'years', 'Tenure cannot exceed 50 years.'],
    ['50.01', 'years', 'Tenure cannot exceed 50 years.'], // would round to 600 months
    ['601', 'months', 'Tenure cannot exceed 600 months.'],
  ] as const)('rejects %j %s', (raw, unit, message) => {
    expect(validateTenure(raw, unit)).toBe(message)
  })
})

describe('validateLoanForm', () => {
  it('returns no errors for valid input', () => {
    expect(validateLoanForm(valid)).toEqual({})
  })

  it('reports every empty field with its own message', () => {
    expect(validateLoanForm({ ...valid, amount: '', rate: ' ', tenure: '' })).toEqual({
      amount: 'Enter a loan amount.',
      rate: 'Enter an interest rate.',
      tenure: 'Enter a loan tenure.',
    })
  })

  it('validates the tenure using the selected unit', () => {
    expect(validateLoanForm({ ...valid, tenure: '2.5', tenureUnit: 'years' }).tenure).toBeUndefined()
    expect(validateLoanForm({ ...valid, tenure: '2.5', tenureUnit: 'months' }).tenure).toBeDefined()
  })
})

describe('toLoanInput', () => {
  it('converts valid values, turning years into months', () => {
    expect(toLoanInput(valid)).toEqual({
      principal: 1_000_000,
      annualRate: 8.5,
      tenureMonths: 240,
    })
  })

  it('keeps months as months and decimal years as whole months', () => {
    expect(toLoanInput({ ...valid, tenure: '18', tenureUnit: 'months' })?.tenureMonths).toBe(18)
    expect(toLoanInput({ ...valid, tenure: '1.5', tenureUnit: 'years' })?.tenureMonths).toBe(18)
  })

  it('keeps paise in the principal', () => {
    expect(toLoanInput({ ...valid, amount: '250000.75' })?.principal).toBe(250_000.75)
  })

  it('returns null when any field is invalid, so no result is shown', () => {
    expect(toLoanInput({ ...valid, rate: '-2' })).toBeNull()
    expect(toLoanInput({ ...valid, amount: '' })).toBeNull()
    expect(toLoanInput({ ...valid, tenure: 'abc' })).toBeNull()
  })
})
