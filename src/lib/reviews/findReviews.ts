import type { Payload, Where } from 'payload'

import type { User } from '@/payload-types'

import { relationId } from '@/lib/relationId'

import {
  type ReviewFilters,
  type ReviewPage,
  REVIEWS_PER_PAGE,
  type ReviewSort,
  type ReviewView,
} from './filters'
import { formatReviewDate } from './formatReviewDate'

const sorts: Record<ReviewSort, string[]> = {
  highest: ['-rating', '-createdAt', '-id'],
  lowest: ['rating', '-createdAt', '-id'],
  newest: ['-createdAt', '-id'],
  relevant: ['-helpfulCount', '-createdAt', '-id'],
}

const approved = (product: number): Where[] => [
  { product: { equals: product } },
  { status: { equals: 'approved' } },
]

/** Reviews of products that visitors can still see. */
const approvedInStore: Where[] = [
  { status: { equals: 'approved' } },
  { 'product._status': { equals: 'published' } },
]

type Args = {
  filters: ReviewFilters
  page?: number
  payload: Payload
  product: number
  user?: null | User
}

export const findReviews = async ({
  filters,
  page = 1,
  payload,
  product,
  user,
}: Args): Promise<ReviewPage> => {
  const and = approved(product)
  if (filters.rating) and.push({ rating: { equals: filters.rating } })
  if (filters.withPhotos) and.push({ 'photos.approved': { equals: true } })
  if (filters.query) {
    and.push({
      or: [{ text: { like: filters.query } }, { authorName: { like: filters.query } }],
    })
  }

  const { docs, hasNextPage, totalDocs } = await payload.find({
    collection: 'reviews',
    depth: 1,
    limit: REVIEWS_PER_PAGE,
    overrideAccess: false,
    page,
    sort: sorts[filters.sort],
    where: { and },
  })

  const votes = new Map<unknown, ReviewView['vote']>()
  if (user && docs.length) {
    const own = await payload.find({
      collection: 'review-votes',
      depth: 0,
      overrideAccess: false,
      pagination: false,
      user,
      where: {
        and: [{ customer: { equals: user.id } }, { review: { in: docs.map(({ id }) => id) } }],
      },
    })
    for (const { review, value } of own.docs) votes.set(relationId(review), value)
  }

  return {
    hasMore: hasNextPage,
    reviews: docs.map((review) => ({
      id: review.id,
      author: review.authorName,
      date: formatReviewDate(review.createdAt),
      helpful: review.helpfulCount ?? 0,
      isoDate: review.createdAt,
      notHelpful: review.notHelpfulCount ?? 0,
      photos: (review.photos ?? []).flatMap((photo) =>
        typeof photo === 'object' && photo.url && photo.width && photo.height
          ? [{ height: photo.height, url: photo.url, width: photo.width }]
          : [],
      ),
      rating: review.rating,
      text: review.text,
      verified: Boolean(review.verifiedBuyer),
      vote: votes.get(review.id) ?? null,
    })),
    total: totalDocs,
  }
}

/** Number of approved reviews for 5, 4, 3, 2 and 1 stars, for one product or the whole store. */
export const countRatings = async (payload: Payload, product?: number) =>
  Promise.all(
    [5, 4, 3, 2, 1].map(async (rating) => ({
      count: (
        await payload.count({
          collection: 'reviews',
          overrideAccess: false,
          where: {
            and: [
              ...(product ? approved(product) : approvedInStore),
              { rating: { equals: rating } },
            ],
          },
        })
      ).totalDocs,
      rating,
    })),
  )

/** The store's average rating, and the reviews other customers found most useful. */
export const findStoreReviews = async (payload: Payload, limit = 8) => {
  const [ratings, { docs }] = await Promise.all([
    countRatings(payload),
    payload.find({
      collection: 'reviews',
      depth: 2,
      limit,
      overrideAccess: false,
      pagination: false,
      populate: { products: { gallery: true, slug: true, title: true } },
      sort: sorts.relevant,
      where: { and: approvedInStore },
    }),
  ])
  const count = ratings.reduce((sum, item) => sum + item.count, 0)
  const stars = ratings.reduce((sum, item) => sum + item.count * item.rating, 0)

  return { average: count ? Math.round((stars / count) * 10) / 10 : 0, count, reviews: docs }
}
