import type { Payload } from 'payload'

import React from 'react'

import type { Product, User } from '@/payload-types'

import { RatingStars, Star } from '@/components/Rating'
import { t } from '@/i18n'
import { getDocumentPath } from '@/lib/paths'
import { emptyReviewFilters } from '@/lib/reviews/filters'
import { countRatings, findReviews } from '@/lib/reviews/findReviews'
import { hasReviewed } from '@/lib/reviews/writeReview'

import { ReviewForm } from './ReviewForm'
import { ReviewList } from './ReviewList'

type Props = { payload: Payload; product: Product; user: null | User }

export const reviewsID = 'avis'

export const Reviews: React.FC<Props> = async ({ payload, product, user }) => {
  const [initial, ratings, isDone] = await Promise.all([
    findReviews({ filters: emptyReviewFilters, payload, product: product.id, user }),
    countRatings(payload, product.id),
    user ? hasReviewed(payload, user.id, product.id) : false,
  ])
  const total = initial.total
  const average = product.averageRating ?? 0

  const form = (
    <ReviewForm
      path={`${getDocumentPath('products', product.slug)}#${reviewsID}`}
      productID={product.id}
      status={!user ? 'guest' : isDone ? 'done' : 'open'}
    />
  )

  return (
    <section className="scroll-mt-4 bg-surface py-14 lg:py-24" id={reviewsID}>
      <div className="container">
        <h2 className="mb-7 text-[1.75rem] text-primary lg:mb-10 lg:text-5xl">{t.reviews.title}</h2>

        {total ? (
          <div className="gap-12 lg:grid lg:grid-cols-[19rem_minmax(0,1fr)] xl:gap-28">
            <div className="mb-8 lg:mb-0">
              <div className="flex items-center gap-6 lg:block">
                <div className="shrink-0 gap-5 lg:flex lg:items-center lg:border-b lg:pb-6">
                  <p className="font-serif text-primary">
                    <span className="sr-only">
                      {t.product.rating(String(average).replace('.', ','), total)}
                    </span>
                    <span aria-hidden>
                      <span className="text-5xl lg:text-[3.5rem]">
                        {average.toFixed(1).replace('.', ',')}
                      </span>
                      <span className="text-muted-foreground"> / 5</span>
                    </span>
                  </p>
                  <div
                    aria-hidden
                    className="mt-2 text-xs text-muted-foreground lg:mt-0 lg:text-sm"
                  >
                    <RatingStars className="mb-1.5 text-base lg:text-lg" rating={average} />
                    {t.reviews.basedOn(total)}
                  </div>
                </div>
                <ul className="flex-1 space-y-1 border-s ps-6 text-sm text-muted-foreground lg:mt-6 lg:space-y-2 lg:border-0 lg:ps-0">
                  {ratings.map(({ count, rating }) => (
                    <li className="flex items-center gap-2.5" key={rating}>
                      <span className="sr-only">
                        {t.reviews.starCount(rating)} : {t.reviews.count(count)}
                      </span>
                      <span aria-hidden className="w-2">
                        {rating}
                      </span>
                      <Star className="size-3.5 shrink-0 text-star" />
                      <span
                        aria-hidden
                        className="h-1 flex-1 overflow-hidden rounded-full bg-border"
                      >
                        <span
                          className="block h-full rounded-full bg-primary"
                          style={{ width: `${(count / total) * 100}%` }}
                        />
                      </span>
                      <span aria-hidden className="w-7 text-end">
                        {count}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-7">{form}</div>
            </div>
            <ReviewList initial={initial} key={product.id} productID={product.id} />
          </div>
        ) : (
          <div className="flex flex-col items-start gap-5">
            <p>{t.reviews.empty}</p>
            {form}
          </div>
        )}
      </div>
    </section>
  )
}
