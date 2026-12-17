import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, PayloadRequest } from 'payload'

import { getVariantStats, saveProductStats } from '@/lib/productStats'

const refresh = async (product: unknown, req: PayloadRequest) => {
  const id = typeof product === 'object' && product ? (product as { id: number }).id : product
  if (!id) return

  await saveProductStats(id as number, await getVariantStats(id as number, req), req)
}

/** Keeps the product's displayed price and stock in step with its sizes. */
export const updateProductAfterVariantChange: CollectionAfterChangeHook = async ({ doc, req }) => {
  await refresh(doc.product, req)
  return doc
}

export const updateProductAfterVariantDelete: CollectionAfterDeleteHook = async ({ doc, req }) => {
  await refresh(doc.product, req)
  return doc
}
