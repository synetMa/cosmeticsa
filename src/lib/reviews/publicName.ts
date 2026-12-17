/** "Salma Bennani" → "Salma B.", so full names are never published. */
export const publicName = (name: null | string | undefined): string => {
  const [first, ...rest] = (name ?? '').trim().split(/\s+/)
  const last = rest.at(-1)
  return first ? `${first}${last ? ` ${last[0].toUpperCase()}.` : ''}` : 'Client'
}
