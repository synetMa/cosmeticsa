import type { Payload } from 'payload'

import { BadgeCheck } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

import type { HomeReviews } from '@/payload-types'

import { RatingStars } from '@/components/Rating'
import { reviewsID } from '@/components/Reviews'
import { Scroller } from '@/components/Scroller'
import { t } from '@/i18n'
import { getDocumentPath } from '@/lib/paths'
import { findStoreReviews } from '@/lib/reviews/findReviews'

type Props = { payload: Payload; section: HomeReviews }

/** Real reviews with the store's real average, good or bad. Nothing here is typed in. */
export const StoreReviews: React.FC<Props> = async ({ payload, section: { title } }) => {
  const { average, count, reviews } = await findStoreReviews(payload)
  if (!count) return null

  return (
    <section className="container py-12 lg:py-20">
      <Scroller
        heading={
          <div>
            <h2 className="text-[1.75rem] leading-tight text-primary lg:text-5xl">{title}</h2>
            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 lg:mt-5">
              <p className="font-serif text-2xl text-primary lg:text-3xl">
                <span className="sr-only">{t.reviews.stars(average)}</span>
                <span aria-hidden>{String(average).replace('.', ',')}</span>
              </p>
              <RatingStars className="text-lg" rating={average} />
              <p className="text-sm text-muted-foreground lg:text-base">
                {t.home.averageRating(count)}
              </p>
            </div>
          </div>
        }
        next={t.home.nextReviews}
        previous={t.home.previousReviews}
      >
        {reviews.map(({ id, authorName, product, rating, text, verifiedBuyer }) => {
          if (typeof product !== 'object') return null
          const image = product.gallery?.[0]?.image
          return (
            <li
              className="flex w-[82%] max-w-88 shrink-0 snap-start flex-col bg-surface p-5 lg:w-[calc((100%-3rem)/3)] lg:max-w-none lg:p-8"
              key={id}
            >
              <span className="sr-only">{t.reviews.stars(rating)}</span>
              <RatingStars rating={rating} />
              <p className="mt-4 line-clamp-5 break-words lg:text-lg lg:leading-relaxed">{text}</p>
              <p className="mt-4 mb-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                <span className="font-medium">{authorName}</span>
                {verifiedBuyer ? (
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <BadgeCheck aria-hidden className="size-4.5" strokeWidth={1.5} />
                    {t.reviews.verified}
                  </span>
                ) : null}
              </p>
              <Link
                className="group mt-auto flex items-center gap-3 border-t pt-4 text-sm"
                href={`${getDocumentPath('products', product.slug)}#${reviewsID}`}
              >
                <span className="relative h-14 w-12 shrink-0 bg-background">
                  {image && typeof image === 'object' && image.url ? (
                    <Image
                      alt=""
                      className="object-contain"
                      fill
                      quality={90}
                      sizes="3rem"
                      src={image.url}
                    />
                  ) : null}
                </span>
                <span className="font-serif text-base text-primary underline-offset-4 group-hover:underline">
                  {product.title}
                </span>
              </Link>
            </li>
          )
        })}
      </Scroller>
    </section>
  )
}
