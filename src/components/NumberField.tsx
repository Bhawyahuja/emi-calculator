import { useId, type ChangeEvent, type ReactNode } from 'react'
import { sanitizeNumericInput } from '../utils/parse'

interface NumberFieldProps {
  name: string
  label: string
  value: string
  placeholder: string
  adornment: string
  adornmentPosition?: 'start' | 'end'
  error?: string
  hint?: string
  allowDecimal: boolean
  onChange: (value: string) => void
  onBlur: () => void
  children?: ReactNode
}

export function NumberField({
  name,
  label,
  value,
  placeholder,
  adornment,
  adornmentPosition = 'start',
  error,
  hint,
  allowDecimal,
  onChange,
  onBlur,
  children,
}: NumberFieldProps) {
  const id = useId()
  const errorId = `${id}-error`
  const hintId = `${id}-hint`
  const describedBy = error ? errorId : hint ? hintId : undefined

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const raw = input.value
    const cleaned = sanitizeNumericInput(raw)

    if (cleaned !== raw) {
      const caret = sanitizeNumericInput(raw.slice(0, input.selectionStart ?? raw.length)).length
      input.value = cleaned
      input.setSelectionRange(caret, caret)
    }
    onChange(cleaned)
  }

  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
      </label>

      <div className="field__row">
        <div
          className={`field__control field__control--${adornmentPosition}${error ? ' field__control--invalid' : ''}`}
        >
          <span className="field__adornment" aria-hidden="true">
            {adornment}
          </span>
          <input
            id={id}
            name={name}
            type="text"
            inputMode={allowDecimal ? 'decimal' : 'numeric'}
            autoComplete="off"
            className="field__input"
            value={value}
            placeholder={placeholder}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            onChange={handleChange}
            onBlur={onBlur}
          />
        </div>
        {children}
      </div>

      {hint && !error && (
        <p id={hintId} className="field__hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="field__error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
