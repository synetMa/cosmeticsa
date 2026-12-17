'use client'

import { Heart } from 'lucide-react'
import React, { useTransition } from 'react'

import { t } from '@/i18n'
import { useWishlist } from '@/providers/Wishlist'
import { cn } from '@/utilities/cn'

/** Heart next to Add to Cart. */
export const FavoriteButton: React.FC<{ className?: string; productID: number }> = ({
  className,
  productID,
}) => {
  const { favorites, toggle } = useWishlist()
  const [isPending, startTransition] = useTransition()
  const isFavorite = favorites.includes(productID)

  return (
    <button
      aria-label={isFavorite ? t.wishlist.remove : t.wishlist.add}
      aria-pressed={isFavorite}
      className={cn(
        'flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-full border border-primary text-primary transition-colors hover:bg-highlight',
        className,
      )}
      disabled={isPending}
      onClick={() => startTransition(() => toggle(productID))}
      type="button"
    >
      <Heart className={cn('size-5', isFavorite && 'fill-primary')} strokeWidth={1.5} />
    </button>
  )
}
