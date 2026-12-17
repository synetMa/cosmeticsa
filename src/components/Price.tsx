import React from 'react'

import { formatPrice } from '@/lib/price'

type Props = {
  as?: 'p' | 'span'
  className?: string
  currencyCode?: string
  currencyCodeClassName?: string
} & (
  | { amount: number; highestAmount?: never; lowestAmount?: never }
  | { amount?: never; highestAmount: number; lowestAmount: number }
)

export const Price = ({
  amount,
  as: Element = 'p',
  className,
  highestAmount,
  lowestAmount,
}: Props) => {
  const lowest = amount ?? lowestAmount
  if (typeof lowest !== 'number') return null

  return (
    <Element className={className}>
      {formatPrice(lowest)}
      {highestAmount && highestAmount !== lowest ? ` – ${formatPrice(highestAmount)}` : null}
    </Element>
  )
}
