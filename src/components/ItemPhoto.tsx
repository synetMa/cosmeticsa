import Image from 'next/image'
import React from 'react'

import type { ItemImage } from '@/lib/product/itemImage'

import { cn } from '@/utilities/cn'

/** Small product photo in the cart and in orders. */
export const ItemPhoto: React.FC<{ className?: string; image: ItemImage | null }> = ({
  className,
  image,
}) => (
  <span className={cn('relative block aspect-5/6 w-20 shrink-0 bg-surface', className)}>
    {image ? (
      <Image
        alt=""
        className={cn('object-contain', image.isJpeg && 'mix-blend-multiply')}
        fill
        sizes="7rem"
        src={image.url}
      />
    ) : null}
  </span>
)
