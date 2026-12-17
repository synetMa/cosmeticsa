/** Search, filters and sorting of a product's reviews. Safe in the browser. */

export const REVIEWS_PER_PAGE = 5
export const MAX_PHOTOS = 4
export const MAX_REVIEW_LENGTH = 2000

export const reviewSorts = ['relevant', 'newest', 'highest', 'lowest'] as const
export type ReviewSort = (typeof reviewSorts)[number]

export type ReviewFilters = {
  query: string
  rating: null | number
  sort: ReviewSort
  withPhotos: boolean
}

export type ReviewView = {
  author: string
  date: string
  helpful: number
  id: number
  isoDate: string
  notHelpful: number
  photos: { height: number; url: string; width: number }[]
  rating: number
  text: string
  verified: boolean
  /** The vote of the customer looking at the page. */
  vote: 'down' | 'up' | null
}

export type ReviewPage = { hasMore: boolean; reviews: ReviewView[]; total: number }

export const emptyReviewFilters: ReviewFilters = {
  query: '',
  rating: null,
  sort: 'relevant',
  withPhotos: false,
}

/** The browser sends these, so nothing about them is trusted. */
export const cleanReviewFilters = (input: unknown): ReviewFilters => {
  const value = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>

  return {
    query: typeof value.query === 'string' ? value.query.trim().slice(0, 100) : '',
    rating: [1, 2, 3, 4, 5].find((rating) => rating === value.rating) ?? null,
    sort: reviewSorts.find((sort) => sort === value.sort) ?? 'relevant',
    withPhotos: value.withPhotos === true,
  }
}
