import type { CollectionBeforeChangeHook } from 'payload'

import { getRatingStats, getVariantStats, summarizeOffers } from '@/lib/productStats'

/** Recalculates price, discount, stock and rating every time a product is saved. */
export const calculateStats: CollectionBeforeChangeHook = async ({ data, originalDoc, req }) => {
  const id = originalDoc?.id

  const prices = data.enableVariants
    ? id
      ? await getVariantStats(id, req)
      : summarizeOffers([])
    : summarizeOffers([data])

  const ratings = id ? await getRatingStats(id, req) : { averageRating: null, reviewCount: 0 }

  return { ...data, ...prices, ...ratings }
}
