// Money and small display helpers. Formatting is done by hand rather than with
// Intl so the pre-rendered page and the browser always agree.

export function formatPrice(amount: number | null | undefined) {
  const value = Number(amount) || 0
  const rounded = Math.round(value * 100) / 100
  const [whole, cents] = rounded.toFixed(Number.isInteger(rounded) ? 0 : 2).split('.')
  const grouped = whole!.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return `Rs ${grouped}${cents ? `.${cents}` : ''}`
}

// Each Koko / Mintpay instalment, rounded up to the rupee (as the server does)
export function instalment(amount: number, instalments = 3) {
  return Math.ceil((Number(amount) || 0) / Math.max(instalments, 1))
}

export function savePercent(price: number, compareAt: number | null | undefined) {
  if (!compareAt || compareAt <= price) return 0
  return Math.round((1 - price / compareAt) * 100)
}
