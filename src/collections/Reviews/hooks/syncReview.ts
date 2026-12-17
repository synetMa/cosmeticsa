import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, PayloadRequest } from 'payload'

import { getRatingStats, saveProductStats } from '@/lib/productStats'
import { relationId } from '@/lib/relationId'

const refreshRating = async (product: unknown, req: PayloadRequest) => {
  const id = relationId(product)
  if (id) await saveProductStats(id, await getRatingStats(id, req), req)
}

/** Updates the product's rating and shows or hides the review's photos. */
export const syncReviewAfterChange: CollectionAfterChangeHook = async ({
  doc,
  previousDoc,
  req,
}) => {
  await refreshRating(doc.product, req)

  const previousProduct = relationId(previousDoc?.product)
  if (previousProduct && previousProduct !== relationId(doc.product)) {
    await refreshRating(previousProduct, req)
  }

  const photos = ((doc.photos ?? []) as unknown[]).map(relationId).filter(Boolean)
  if (photos.length) {
    await req.payload.update({
      collection: 'review-photos',
      data: { approved: doc.status === 'approved' },
      req,
      where: { id: { in: photos } },
    })
  }

  return doc
}

export const syncReviewAfterDelete: CollectionAfterDeleteHook = async ({ doc, req }) => {
  await refreshRating(doc.product, req)

  // Nothing else uses these files, so they go with the review.
  const photos = ((doc.photos ?? []) as unknown[]).map(relationId).filter(Boolean)
  if (photos.length) {
    await req.payload.delete({
      collection: 'review-photos',
      req,
      where: { id: { in: photos } },
    })
  }

  return doc
}
