export type TenureUnit = 'months' | 'years'

export interface LoanFormValues {
  amount: string
  rate: string
  tenure: string
  tenureUnit: TenureUnit
}

export type LoanField = 'amount' | 'rate' | 'tenure'

export type LoanFormErrors = Partial<Record<LoanField, string>>

export interface LoanInput {
  principal: number
  annualRate: number
  tenureMonths: number
}

export interface EmiResult {
  emi: number
  totalPayable: number
  totalInterest: number
}
