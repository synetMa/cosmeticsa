import type { Payload } from 'payload'

import { randomUUID } from 'crypto'

import type { User } from '@/payload-types'

import { MAX_PHOTOS, MAX_REVIEW_LENGTH } from './filters'
import { publicName } from './publicName'

const MAX_PHOTO_SIZE = 5 * 1024 * 1024
const photoTypes = ['image/jpeg', 'image/png', 'image/webp']

export type ReviewResult = 'duplicate' | 'invalid' | 'ok'

type ReviewInput = { photos: File[]; product: number; rating: number; text: string }

export const hasReviewed = async (payload: Payload, customer: number, product: number) =>
  (
    await payload.count({
      collection: 'reviews',
      where: { and: [{ customer: { equals: customer } }, { product: { equals: product } }] },
    })
  ).totalDocs > 0

/** Saves a review that waits for approval. If anything fails, its photos are removed again. */
export const createReview = async (
  payload: Payload,
  user: User,
  { photos, product, rating, text }: ReviewInput,
): Promise<ReviewResult> => {
  const isValid =
    Number.isInteger(product) &&
    [1, 2, 3, 4, 5].includes(rating) &&
    text.trim().length > 0 &&
    text.trim().length <= MAX_REVIEW_LENGTH &&
    photos.length <= MAX_PHOTOS &&
    photos.every(({ size, type }) => size <= MAX_PHOTO_SIZE && photoTypes.includes(type))
  if (!isValid) return 'invalid'
  if (await hasReviewed(payload, user.id, product)) return 'duplicate'

  const access = { overrideAccess: false, user } as const
  const photoIDs: number[] = []
  try {
    for (const photo of photos) {
      const data = Buffer.from(await photo.arrayBuffer())
      const { id } = await payload.create({
        ...access,
        collection: 'review-photos',
        data: {},
        file: {
          name: `avis-${randomUUID()}.${photo.type.split('/')[1]}`,
          data,
          mimetype: photo.type,
          size: data.length,
        },
      })
      photoIDs.push(id)
    }

    await payload.create({
      ...access,
      collection: 'reviews',
      data: {
        // The server sets these itself for customers; they matter when an admin writes.
        authorName: publicName(user.name),
        customer: user.id,
        photos: photoIDs,
        product,
        rating,
        status: 'pending',
        text: text.trim(),
      },
    })
    return 'ok'
  } catch (error) {
    if (photoIDs.length) {
      await payload.delete({ collection: 'review-photos', where: { id: { in: photoIDs } } })
    }
    // Two clicks at the same moment: the first one was saved.
    if (await hasReviewed(payload, user.id, product)) return 'duplicate'
    throw error
  }
}

/** Adds, changes or (with the same vote again) removes a customer's vote. */
export const voteReview = async (
  payload: Payload,
  user: User,
  review: number,
  value: 'down' | 'up',
) => {
  const access = { overrideAccess: false, user } as const
  const { docs } = await payload.find({
    ...access,
    collection: 'review-votes',
    depth: 0,
    limit: 1,
    where: { and: [{ customer: { equals: user.id } }, { review: { equals: review } }] },
  })
  const previous = docs[0]
  let vote: 'down' | 'up' | null = value

  if (!previous) {
    await payload.create({
      ...access,
      collection: 'review-votes',
      data: { customer: user.id, review, value },
    })
  } else if (previous.value === value) {
    await payload.delete({ ...access, id: previous.id, collection: 'review-votes' })
    vote = null
  } else {
    await payload.update({
      ...access,
      id: previous.id,
      collection: 'review-votes',
      data: { value },
    })
  }

  const saved = await payload.findByID({ id: review, collection: 'reviews', depth: 0 })
  return { helpful: saved.helpfulCount ?? 0, notHelpful: saved.notHelpfulCount ?? 0, vote }
}
