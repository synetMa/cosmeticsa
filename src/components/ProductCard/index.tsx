import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

import type { Product, ProductsSelect } from '@/payload-types'

import { Rating } from '@/components/Rating'
import { Button } from '@/components/ui/button'
import { t } from '@/i18n'
import { getDocumentPath } from '@/lib/paths'
import { formatPrice } from '@/lib/price'
import { cn } from '@/utilities/cn'

import { AddToCartButton } from './AddToCartButton'

/** What a card needs. Use with `depth: 1` so the brand, badge and image are filled in. */
export const productCardSelect = {
  averageRating: true,
  badge: true,
  brand: true,
  discountPercent: true,
  displayCompareAtPrice: true,
  displayPrice: true,
  enableVariants: true,
  gallery: true,
  inStock: true,
  inventory: true,
  reviewCount: true,
  slug: true,
  title: true,
} as const satisfies ProductsSelect

type CardProduct = { id: number } & Pick<Product, keyof typeof productCardSelect>

type Props = {
  product: CardProduct
  /** `sizes` of the image, for grids that are not 2 columns on mobile and 4 on desktop. */
  sizes?: string
}

const getBadge = ({ badge, discountPercent, inStock }: CardProduct) => {
  if (!inStock) return t.product.outOfStock
  if (badge && typeof badge === 'object') return badge.title
  return discountPercent ? `-${discountPercent} %` : null
}

const buttonPlacement =
  'relative z-10 col-start-1 row-start-3 w-full px-2 text-xs desktop-hover:row-start-1 desktop-hover:mx-4 desktop-hover:mb-4 desktop-hover:w-auto desktop-hover:self-end desktop-hover:text-sm desktop-hover:[article:not(:hover,:focus-within)>&]:opacity-0! desktop-hover:transition-opacity'

export const ProductCard: React.FC<Props> = ({
  product,
  sizes = '(min-width: 64rem) 25vw, 50vw',
}) => {
  const { brand, displayCompareAtPrice, displayPrice, enableVariants, inStock, title } = product
  const href = getDocumentPath('products', product.slug)
  const image = product.gallery?.[0]?.image
  const badge = getBadge(product)

  return (
    <article className="group relative grid h-full grid-cols-1 grid-rows-[auto_1fr_auto] content-start">
      <div className="relative col-start-1 row-start-1 aspect-5/6 overflow-hidden bg-surface transition-colors desktop-hover:group-focus-within:bg-highlight desktop-hover:group-hover:bg-highlight">
        {image && typeof image === 'object' && image.url ? (
          <Image
            alt=""
            // A JPEG has no transparency: multiply melts its white background into the card.
            className={cn(
              'object-contain',
              image.mimeType === 'image/jpeg' && 'mix-blend-multiply',
            )}
            fill
            quality={90}
            sizes={sizes}
            src={image.url}
          />
        ) : null}
        {badge ? (
          <span className="absolute end-2 top-2 rounded-full border border-primary bg-background/60 px-2 py-0.5 text-[0.625rem] uppercase leading-4 tracking-label text-primary lg:end-4 lg:top-4 lg:px-3 lg:text-xs lg:leading-5">
            {badge}
          </span>
        ) : null}
      </div>

      <div className="col-start-1 row-start-2 pt-3 pb-3 lg:pt-4 lg:pb-0">
        {brand && typeof brand === 'object' ? (
          <p className="text-[0.625rem] uppercase tracking-label text-muted-foreground lg:text-xs">
            {brand.title}
          </p>
        ) : null}

        <div className="mt-1 flex flex-col justify-between gap-x-4 gap-y-1 lg:mt-2 lg:flex-row lg:items-baseline">
          <h3 className="text-base leading-tight text-primary lg:text-[1.375rem]">
            <Link
              className="outline-none after:absolute after:inset-0 focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring"
              href={href}
            >
              {title}
            </Link>
          </h3>

          {typeof displayPrice === 'number' ? (
            <p className="shrink-0 text-sm font-medium lg:text-base">
              <span className="sr-only">{t.product.price} : </span>
              {enableVariants ? `${t.product.from} ` : null}
              {formatPrice(displayPrice)}
              {displayCompareAtPrice ? (
                <>
                  <span className="sr-only">, {t.product.oldPrice} : </span>
                  <s className="ms-1.5 text-xs font-normal text-muted-foreground lg:text-sm">
                    {formatPrice(displayCompareAtPrice)}
                  </s>
                </>
              ) : null}
            </p>
          ) : null}
        </div>

        {product.reviewCount && product.averageRating ? (
          <Rating
            className="mt-1.5 text-xs lg:mt-2 lg:text-sm"
            count={product.reviewCount}
            rating={product.averageRating}
          />
        ) : null}
      </div>

      {!inStock ? (
        <Button className={buttonPlacement} disabled>
          {t.product.outOfStock}
        </Button>
      ) : enableVariants ? (
        <Button asChild className={buttonPlacement}>
          <Link href={href}>
            {t.cart.chooseSize}
            <span className="sr-only"> : {title}</span>
          </Link>
        </Button>
      ) : (
        <AddToCartButton
          className={buttonPlacement}
          inventory={product.inventory ?? 0}
          productID={product.id}
          title={title}
        />
      )}
    </article>
  )
}
