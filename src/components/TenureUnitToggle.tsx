import type { TenureUnit } from '../types/loan'

interface TenureUnitToggleProps {
  value: TenureUnit
  onChange: (unit: TenureUnit) => void
}

const UNITS: { value: TenureUnit; label: string }[] = [
  { value: 'years', label: 'Years' },
  { value: 'months', label: 'Months' },
]

export function TenureUnitToggle({ value, onChange }: TenureUnitToggleProps) {
  return (
    <fieldset className="segmented">
      <legend className="visually-hidden">Tenure unit</legend>
      {UNITS.map((unit) => (
        <label key={unit.value} className="segmented__option">
          <input
            type="radio"
            name="tenureUnit"
            value={unit.value}
            checked={value === unit.value}
            onChange={() => onChange(unit.value)}
          />
          <span>{unit.label}</span>
        </label>
      ))}
    </fieldset>
  )
}
