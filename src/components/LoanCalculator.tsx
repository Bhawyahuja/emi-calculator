import { useState } from 'react'
import type { LoanField, LoanFormErrors, LoanFormValues, TenureUnit } from '../types/loan'
import { calculateEmi } from '../utils/emi'
import { parseNumber } from '../utils/parse'
import { monthsToYearsText, tenureToMonths } from '../utils/tenure'
import { toLoanInput, validateLoanForm } from '../utils/validation'
import { LoanForm } from './LoanForm'
import { ResultsPanel } from './ResultsPanel'
import './LoanCalculator.css'

const EMPTY_VALUES: LoanFormValues = { amount: '', rate: '', tenure: '', tenureUnit: 'years' }
const NOT_TOUCHED: Record<LoanField, boolean> = { amount: false, rate: false, tenure: false }

export function LoanCalculator() {
  const [values, setValues] = useState(EMPTY_VALUES)
  // A field shows its error only after the user has left it once.
  const [touched, setTouched] = useState(NOT_TOUCHED)

  const errors = validateLoanForm(values)
  const visibleErrors: LoanFormErrors = {
    amount: touched.amount ? errors.amount : undefined,
    rate: touched.rate ? errors.rate : undefined,
    tenure: touched.tenure ? errors.tenure : undefined,
  }

  // null while any field is invalid, so no misleading numbers are shown.
  const input = toLoanInput(values)
  const result = input ? calculateEmi(input) : null

  // Available as soon as the tenure field alone is valid, for the "Equals 240 months" hint.
  const tenureMonths = errors.tenure
    ? null
    : tenureToMonths(parseNumber(values.tenure) as number, values.tenureUnit)

  function handleFieldChange(field: LoanField, value: string) {
    setValues({ ...values, [field]: value })
  }

  function handleFieldBlur(field: LoanField) {
    setTouched({ ...touched, [field]: true })
  }

  // Convert the tenure so the duration stays the same (20 years → 240 months).
  // An invalid tenure can't be converted meaningfully, so it is cleared instead.
  function handleTenureUnitChange(unit: TenureUnit) {
    let tenure = ''
    if (tenureMonths !== null) {
      tenure = unit === 'months' ? String(tenureMonths) : monthsToYearsText(tenureMonths)
    }
    setValues({ ...values, tenureUnit: unit, tenure })
    setTouched({ ...touched, tenure: false })
  }

  function handleReset() {
    setValues(EMPTY_VALUES)
    setTouched(NOT_TOUCHED)
  }

  return (
    <div className="calculator">
      <LoanForm
        values={values}
        errors={visibleErrors}
        tenureMonths={tenureMonths}
        onFieldChange={handleFieldChange}
        onFieldBlur={handleFieldBlur}
        onTenureUnitChange={handleTenureUnitChange}
        onReset={handleReset}
      />
      <ResultsPanel result={result} principal={input?.principal ?? 0} />
    </div>
  )
}
