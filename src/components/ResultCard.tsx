interface ResultCardProps {
  label: string
  value: string
  variant?: 'primary' | 'default'
}

export function ResultCard({ label, value, variant = 'default' }: ResultCardProps) {
  return (
    <div className={`result-card result-card--${variant}`}>
      <dt className="result-card__label">{label}</dt>
      <dd className="result-card__value">{value}</dd>
    </div>
  )
}
