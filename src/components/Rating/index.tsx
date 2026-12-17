import React from 'react'

import { t } from '@/i18n'
import { cn } from '@/utilities/cn'

const star =
  'M10 1.500l2.600 5.500 6 .8-4.400 4.200 1.100 6L10 15.100 4.700 18l1.100-6L1.400 7.800l6-.8z'

const Stars: React.FC<{ className?: string }> = ({ className }) => (
  <svg aria-hidden className={cn('h-full w-auto', className)} viewBox="0 0 100 20">
    {[0, 20, 40, 60, 80].map((x) => (
      <path d={star} fill="currentColor" key={x} transform={`translate(${x} 0)`} />
    ))}
  </svg>
)

/** One star, in the current text colour. */
export const Star: React.FC<{ className?: string }> = ({ className }) => (
  <svg aria-hidden className={className} viewBox="0 0 20 20">
    <path d={star} fill="currentColor" />
  </svg>
)

/** Five stars filled to the exact rating. Decorative: write the rating in text next to it. */
export const RatingStars: React.FC<{ className?: string; rating: number }> = ({
  className,
  rating,
}) => (
  <span
    aria-hidden
    className={cn('relative block h-[1em] w-[5em] shrink-0 text-border', className)}
  >
    <Stars />
    <span
      className="absolute inset-y-0 start-0 overflow-hidden text-star"
      style={{ width: `${(rating / 5) * 100}%` }}
    >
      <Stars className="w-[5em] max-w-none" />
    </span>
  </span>
)

type Props = {
  className?: string
  count: number
  /** Text after the stars. The number of reviews in brackets by default. */
  label?: string
  rating: number
}

export const Rating: React.FC<Props> = ({ className, count, label, rating }) => (
  <div className={cn('flex items-center gap-1.5 text-sm text-muted-foreground', className)}>
    <span className="sr-only">{t.product.rating(String(rating).replace('.', ','), count)}</span>
    <RatingStars rating={rating} />
    <span aria-hidden>{label ?? `(${count})`}</span>
  </div>
)
