import React from 'react'

const longDate = new Intl.DateTimeFormat('fr-FR', {
  dateStyle: 'long',
  timeZone: 'Africa/Casablanca',
})

export const PostDate: React.FC<{ date?: null | string }> = ({ date }) =>
  date ? <time dateTime={date}>{longDate.format(new Date(date))}</time> : null
