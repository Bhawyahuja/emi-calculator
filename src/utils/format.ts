// Formatters are created once and reused; constructing Intl objects is relatively slow.
const rupees = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

const rupeesWithPaise = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/**
 * Indian Rupees with lakh/crore grouping, rounded to the nearest rupee: ₹10,00,000.
 * This is the only place results are rounded.
 */
export function formatINR(value: number): string {
  return rupees.format(Math.round(value))
}

/** Echoes a typed amount without rounding away paise: ₹10,00,000 or ₹10,00,000.50. */
export function formatINRWithPaise(value: number): string {
  return Number.isInteger(value) ? rupees.format(value) : rupeesWithPaise.format(value)
}
