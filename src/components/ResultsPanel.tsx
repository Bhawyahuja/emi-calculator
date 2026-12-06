import { useId } from 'react'
import type { EmiResult } from '../types/loan'
import { formatINR } from '../utils/format'
import { BreakdownBar } from './BreakdownBar'
import { ResultCard } from './ResultCard'

interface ResultsPanelProps {
  result: EmiResult | null
  principal: number
}

export function ResultsPanel({ result, principal }: ResultsPanelProps) {
  const titleId = useId()

  return (
    <section className="panel results" aria-labelledby={titleId}>
      <h2 id={titleId} className="panel__title">
        Your repayment
      </h2>
      <p className="visually-hidden" role="status">
        {result
          ? `Monthly EMI ${formatINR(result.emi)}. Total interest ${formatINR(result.totalInterest)}. Total amount payable ${formatINR(result.totalPayable)}.`
          : 'No results yet.'}
      </p>

      {result ? (
        <>
          <dl className="result-cards">
            <ResultCard label="Monthly EMI" value={formatINR(result.emi)} variant="primary" />
            <ResultCard label="Total interest" value={formatINR(result.totalInterest)} />
            <ResultCard label="Total amount payable" value={formatINR(result.totalPayable)} />
          </dl>
          <BreakdownBar principal={principal} interest={result.totalInterest} />
          <p className="results__note">
            Amounts are rounded to the nearest rupee for display. Totals use the unrounded EMI.
          </p>
        </>
      ) : (
        <p className="results__empty">
          Enter a valid loan amount, interest rate and tenure to see your EMI.
        </p>
      )}
    </section>
  )
}
