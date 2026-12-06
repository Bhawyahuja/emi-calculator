import type { LoanField, LoanFormErrors, LoanFormValues, TenureUnit } from '../types/loan'
import { formatINR, formatINRWithPaise } from '../utils/format'
import { parseNumber } from '../utils/parse'
import { monthsToYearsText } from '../utils/tenure'
import { LIMITS, validateAmount } from '../utils/validation'
import { NumberField } from './NumberField'
import { TenureUnitToggle } from './TenureUnitToggle'

interface LoanFormProps {
  values: LoanFormValues
  errors: LoanFormErrors
  tenureMonths: number | null
  onFieldChange: (field: LoanField, value: string) => void
  onFieldBlur: (field: LoanField) => void
  onTenureUnitChange: (unit: TenureUnit) => void
  onReset: () => void
}

export function LoanForm({
  values,
  errors,
  tenureMonths,
  onFieldChange,
  onFieldBlur,
  onTenureUnitChange,
  onReset,
}: LoanFormProps) {
  return (
    <form className="panel loan-form" noValidate onSubmit={(event) => event.preventDefault()}>
      <h2 className="panel__title">Loan details</h2>

      <NumberField
        name="amount"
        label="Loan amount"
        adornment="₹"
        placeholder="e.g. 1000000"
        allowDecimal
        hint={amountHint(values.amount)}
        value={values.amount}
        error={errors.amount}
        onChange={(value) => onFieldChange('amount', value)}
        onBlur={() => onFieldBlur('amount')}
      />

      <NumberField
        name="rate"
        label="Annual interest rate"
        adornment="%"
        adornmentPosition="end"
        placeholder="e.g. 8.5"
        allowDecimal
        hint={`0% to ${LIMITS.maxRate}%. Use 0 for an interest-free loan.`}
        value={values.rate}
        error={errors.rate}
        onChange={(value) => onFieldChange('rate', value)}
        onBlur={() => onFieldBlur('rate')}
      />

      <NumberField
        name="tenure"
        label="Loan tenure"
        adornment={values.tenureUnit === 'years' ? 'yrs' : 'mo'}
        adornmentPosition="end"
        placeholder={values.tenureUnit === 'years' ? 'e.g. 20' : 'e.g. 240'}
        allowDecimal={values.tenureUnit === 'years'}
        hint={tenureHint(values.tenureUnit, tenureMonths)}
        value={values.tenure}
        error={errors.tenure}
        onChange={(value) => onFieldChange('tenure', value)}
        onBlur={() => onFieldBlur('tenure')}
      >
        <TenureUnitToggle value={values.tenureUnit} onChange={onTenureUnitChange} />
      </NumberField>

      <button type="button" className="button button--secondary" onClick={onReset}>
        Clear inputs
      </button>
    </form>
  )
}

function tenureHint(unit: TenureUnit, months: number | null): string {
  if (months !== null) {
    if (unit === 'years') return `Equals ${months} ${months === 1 ? 'month' : 'months'}.`
    const years = monthsToYearsText(months)
    const prefix = Number(years) * 12 === months ? 'Equals' : 'About'
    return `${prefix} ${years} ${years === '1' ? 'year' : 'years'}.`
  }
  return unit === 'years'
    ? `Up to ${LIMITS.maxTenureMonths / 12} years. Decimals like 1.5 are allowed.`
    : `Whole months, up to ${LIMITS.maxTenureMonths}.`
}

function amountHint(raw: string): string {
  if (validateAmount(raw) === undefined) {
    return `Equals ${formatINRWithPaise(parseNumber(raw) as number)}.`
  }
  return `${formatINR(LIMITS.minAmount)} to ₹100 crore.`
}
