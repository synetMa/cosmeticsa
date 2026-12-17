const timeZone = 'Africa/Casablanca'
const day = new Intl.DateTimeFormat('en-CA', { timeZone })
const longDate = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeZone })
const relative = new Intl.RelativeTimeFormat('fr-FR', { numeric: 'auto' })

/** "Aujourd’hui", "Hier", "Il y a 3 jours", then the full date after a week. */
export const formatReviewDate = (isoDate: string, now = new Date()): string => {
  const date = new Date(isoDate)
  const days = Math.round((Date.parse(day.format(now)) - Date.parse(day.format(date))) / 86_400_000)
  if (days < 0 || days >= 7) return longDate.format(date)

  const text = relative.format(-days, 'day')
  // French also has "avant-hier", which reads well here too.
  return text[0].toUpperCase() + text.slice(1)
}
