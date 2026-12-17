/**
 * Reads a price typed in French or English style and returns centimes.
 * "150,50", "150.50" and "1 250,5" all work. Three digits after a separator mean
 * thousands ("1.250" is 1250). Returns null for an empty or invalid value.
 */
export const parsePrice = (input: string): number | null => {
  const compact = input.replace(/[\s\u00a0\u202f]/g, '').replace(/(DH|MAD)$/i, '')
  if (!/^\d[\d.,]*$/.test(compact)) return null

  const decimals = compact.match(/[.,](\d{0,2})$/)
  const whole = (decimals ? compact.slice(0, decimals.index) : compact).replace(/[.,]/g, '')
  const cents = (decimals?.[1] ?? '').padEnd(2, '0')

  return Number(whole) * 100 + Number(cents)
}

/** Centimes as plain editable text: 15050 → "150,50". */
export const priceToText = (centimes: number | null | undefined): string =>
  typeof centimes === 'number' ? (centimes / 100).toFixed(2).replace('.', ',') : ''

/** Price shown to shoppers: 6500 → "65 DH", 125050 → "1 250,50 DH". */
export const formatPrice = (centimes: number): string => {
  const [whole, cents] = (centimes / 100).toFixed(2).split('.')
  const grouped = whole.replace(/\B(?=(\d{3})+$)/g, '\u00a0')

  return `${grouped}${cents === '00' ? '' : `,${cents}`}\u00a0DH`
}
