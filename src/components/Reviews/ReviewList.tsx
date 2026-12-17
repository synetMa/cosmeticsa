'use client'

import { Funnel, Search } from 'lucide-react'
import React, { useEffect, useRef, useState, useTransition } from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { PillSelect } from '@/components/ui/pill-select'
import { t } from '@/i18n'
import {
  emptyReviewFilters,
  type ReviewFilters,
  type ReviewPage,
  type ReviewSort,
  reviewSorts,
} from '@/lib/reviews/filters'
import { cn } from '@/utilities/cn'

import { loadReviewsAction } from './actions'
import { ReviewItem } from './ReviewItem'

const TYPING_PAUSE = 350

type Props = { initial: ReviewPage; productID: number }

export const ReviewList: React.FC<Props> = ({ initial, productID }) => {
  const [filters, setFilters] = useState(emptyReviewFilters)
  const [result, setResult] = useState(initial)
  const [page, setPage] = useState(1)
  const [areFiltersOpen, setAreFiltersOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const lastRequest = useRef(0)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  const load = (next: ReviewFilters, nextPage: number) => {
    const request = ++lastRequest.current
    startTransition(async () => {
      try {
        const loaded = await loadReviewsAction(productID, next, nextPage)
        // A slower answer to an older question must not replace a newer one.
        if (request !== lastRequest.current) return
        setPage(nextPage)
        setResult((previous) => {
          if (nextPage === 1) return loaded
          const known = new Set(previous.reviews.map(({ id }) => id))
          return {
            ...loaded,
            reviews: [...previous.reviews, ...loaded.reviews.filter(({ id }) => !known.has(id))],
          }
        })
      } catch {
        toast.error(t.reviews.error)
      }
    })
  }

  const change = (changes: Partial<ReviewFilters>, delay = 0) => {
    const next = { ...filters, ...changes }
    setFilters(next)
    clearTimeout(timer.current)
    if (delay) timer.current = setTimeout(() => load(next, 1), delay)
    else load(next, 1)
  }

  return (
    <div>
      <form
        className="flex flex-wrap gap-2 pb-5 lg:pb-6"
        onSubmit={(event) => {
          event.preventDefault()
          change({})
        }}
        role="search"
      >
        <div className="relative min-w-0 flex-1 basis-40">
          <Search
            aria-hidden
            className="pointer-events-none absolute start-4 top-1/2 size-4.5 -translate-y-1/2"
            strokeWidth={1.5}
          />
          <input
            aria-label={t.reviews.search}
            className="h-11 w-full rounded-full border border-primary/60 bg-background ps-11 pe-4 text-base placeholder:text-muted-foreground"
            maxLength={100}
            onChange={(event) => change({ query: event.target.value }, TYPING_PAUSE)}
            placeholder={t.header.search}
            type="search"
            value={filters.query}
          />
        </div>
        <button
          aria-expanded={areFiltersOpen}
          className="flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full border border-primary/60 bg-background px-5 lg:hidden"
          onClick={() => setAreFiltersOpen((open) => !open)}
          type="button"
        >
          <Funnel aria-hidden className="size-4.5" strokeWidth={1.5} />
          {t.reviews.filters}
        </button>
        <div
          className={cn(
            'w-full flex-wrap gap-2 lg:flex lg:w-auto lg:flex-nowrap',
            areFiltersOpen ? 'flex' : 'hidden',
          )}
        >
          <PillSelect
            aria-label={t.reviews.sort}
            className="flex-1 lg:w-50 lg:flex-none"
            onChange={(event) => change({ sort: event.target.value as ReviewSort })}
            value={filters.sort}
          >
            {reviewSorts.map((sort) => (
              <option key={sort} value={sort}>
                {t.reviews.sorts[sort]}
              </option>
            ))}
          </PillSelect>
          <PillSelect
            aria-label={t.reviews.ratingFilter}
            className="flex-1 lg:w-50 lg:flex-none"
            onChange={(event) => change({ rating: Number(event.target.value) || null })}
            value={filters.rating ?? ''}
          >
            <option value="">{t.reviews.allRatings}</option>
            {[5, 4, 3, 2, 1].map((rating) => (
              <option key={rating} value={rating}>
                {t.reviews.starCount(rating)}
              </option>
            ))}
          </PillSelect>
          <label className="flex h-11 cursor-pointer items-center gap-3 rounded-full border border-primary/60 bg-background px-5 whitespace-nowrap has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring">
            {t.reviews.withPhotos}
            <input
              checked={filters.withPhotos}
              className="size-4 cursor-pointer appearance-none rounded-full border border-input bg-background outline-none checked:border-4 checked:border-primary"
              onChange={(event) => change({ withPhotos: event.target.checked })}
              type="checkbox"
            />
          </label>
        </div>
      </form>

      <div
        aria-busy={isPending}
        className={cn('transition-opacity duration-200', isPending && 'opacity-50')}
      >
        <p className="sr-only" role="status">
          {isPending ? null : t.reviews.count(result.total)}
        </p>
        {result.reviews.length ? (
          <ul className="border-b">
            {result.reviews.map((review) => (
              <ReviewItem key={review.id} review={review} />
            ))}
          </ul>
        ) : (
          <p className="border-y py-12 text-center">{t.reviews.noMatch}</p>
        )}
        {result.hasMore ? (
          <div className="mt-8 flex justify-center">
            <Button
              disabled={isPending}
              onClick={() => load(filters, page + 1)}
              type="button"
              variant="outline"
            >
              {t.reviews.more}
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  )
}
