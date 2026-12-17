/** "+212 6 12-34-56-78" → "0612345678". Returns null when it is not a Moroccan number. */
export const normalizePhone = (input: unknown): null | string => {
  if (typeof input !== 'string') return null
  const digits = input
    .replace(/[\s().\-\u00a0\u202f]/g, '')
    .replace(/^(\+|00)212/, '0')
    .replace(/^00/, '0')

  return /^0[5-8]\d{8}$/.test(digits) ? digits : null
}

/** "0612345678" → "06 12 34 56 78". */
export const formatPhone = (phone: string): string => phone.replace(/(\d{2})(?=\d)/g, '$1 ')
