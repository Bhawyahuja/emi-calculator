export interface Breakdown {
  /** Exact shares (0–100), used for the bar widths. */
  principalShare: number
  interestShare: number
  /** Display labels with one decimal place. They always add up to 100.0%. */
  principalLabel: string
  interestLabel: string
}

/**
 * Splits the total repayment into principal and interest percentages.
 *
 * Rounding each share on its own can give totals like 43.3% + 56.8% = 100.1%.
 * Instead we round the principal share and give interest the remainder,
 * working in tenths of a percent (integers) to avoid floating-point drift.
 * A non-zero interest that rounds to 0.0% is shown as "<0.1%", not "0.0%".
 */
export function getBreakdown(principal: number, interest: number): Breakdown {
  const total = principal + interest
  const principalShare = (principal / total) * 100
  const interestShare = (interest / total) * 100

  const principalTenths = Math.round(principalShare * 10)
  const interestTenths = 1000 - principalTenths

  if (interest > 0 && interestTenths === 0) {
    return { principalShare, interestShare, principalLabel: '>99.9%', interestLabel: '<0.1%' }
  }

  return {
    principalShare,
    interestShare,
    principalLabel: `${(principalTenths / 10).toFixed(1)}%`,
    interestLabel: `${(interestTenths / 10).toFixed(1)}%`,
  }
}
