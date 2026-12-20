const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** "2026.6.21" → "21 Jun 2026". Anything else comes back unchanged. */
export function plainDate(dotted: string): string {
  const [y, m, d] = dotted.split('.').map(Number)
  return y && MONTHS[m - 1] && d ? `${d} ${MONTHS[m - 1]} ${y}` : dotted
}
