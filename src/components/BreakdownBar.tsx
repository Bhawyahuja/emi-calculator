import { useId } from 'react'
import { getBreakdown } from '../utils/breakdown'
import { formatINR } from '../utils/format'

interface BreakdownBarProps {
  principal: number
  interest: number
}

export function BreakdownBar({ principal, interest }: BreakdownBarProps) {
  const { principalShare, interestShare, principalLabel, interestLabel } = getBreakdown(
    principal,
    interest,
  )

  const titleId = useId()

  return (
    <section className="breakdown" aria-labelledby={titleId}>
      <h3 id={titleId} className="breakdown__title">
        Principal vs interest
      </h3>

      <div className="breakdown__bar" aria-hidden="true">
        <div
          className="breakdown__segment breakdown__segment--principal"
          style={{ width: `${principalShare}%` }}
        />
        {interest > 0 && (
          <div
            className="breakdown__segment breakdown__segment--interest"
            style={{ width: `${interestShare}%` }}
          />
        )}
      </div>

      {/* Text labels and values mean colour is never the only cue. */}
      <ul className="breakdown__legend">
        <li>
          <span className="swatch swatch--principal" aria-hidden="true" />
          <span className="breakdown__name">Principal</span>
          <span className="breakdown__amount">
            {formatINR(principal)} <span aria-hidden="true">·</span> {principalLabel}
          </span>
        </li>
        <li>
          <span className="swatch swatch--interest" aria-hidden="true" />
          <span className="breakdown__name">Interest</span>
          <span className="breakdown__amount">
            {formatINR(interest)} <span aria-hidden="true">·</span> {interestLabel}
          </span>
        </li>
      </ul>
    </section>
  )
}
