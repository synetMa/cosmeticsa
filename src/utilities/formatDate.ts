/** "17 décembre 2026", on Moroccan time. */
export const formatDate = (date: string): string =>
  new Intl.DateTimeFormat('fr-MA', { dateStyle: 'long', timeZone: 'Africa/Casablanca' }).format(
    new Date(date),
  )
