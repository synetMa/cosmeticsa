'use server'

import configPromise from '@payload-config'
import { headers } from 'next/headers'
import { getPayload } from 'payload'

import { cleanReviewFilters, type ReviewPage } from '@/lib/reviews/filters'
import { findReviews } from '@/lib/reviews/findReviews'
import { createReview, type ReviewResult, voteReview } from '@/lib/reviews/writeReview'

const getSession = async () => {
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers: await headers() })
  return { payload, user }
}

const isID = (value: unknown): value is number => Number.isInteger(value) && (value as number) > 0

export const loadReviewsAction = async (
  product: number,
  filters: unknown,
  page: number,
): Promise<ReviewPage> => {
  if (!isID(product) || !isID(page)) return { hasMore: false, reviews: [], total: 0 }
  const { payload, user } = await getSession()

  return findReviews({ filters: cleanReviewFilters(filters), page, payload, product, user })
}

export type VoteResult =
  | { error: 'failed' | 'login' }
  | { helpful: number; notHelpful: number; vote: 'down' | 'up' | null }

export const voteReviewAction = async (review: number, value: string): Promise<VoteResult> => {
  if (!isID(review) || (value !== 'up' && value !== 'down')) return { error: 'failed' }
  const { payload, user } = await getSession()
  if (!user) return { error: 'login' }

  try {
    return await voteReview(payload, user, review, value)
  } catch (error) {
    payload.logger.error({ err: error, msg: 'Review vote failed' })
    return { error: 'failed' }
  }
}

export const submitReviewAction = async (
  form: FormData,
): Promise<'error' | 'login' | ReviewResult> => {
  const { payload, user } = await getSession()
  if (!user) return 'login'

  const text = form.get('text')
  try {
    return await createReview(payload, user, {
      photos: form.getAll('photos').filter((item) => item instanceof File),
      product: Number(form.get('product')),
      rating: Number(form.get('rating')),
      text: typeof text === 'string' ? text : '',
    })
  } catch (error) {
    payload.logger.error({ err: error, msg: 'Review not saved' })
    return 'error'
  }
}
