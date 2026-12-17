import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, PayloadRequest } from 'payload'

import { relationId } from '@/lib/relationId'
import { hasBoughtProduct } from '@/lib/verifiedBuyer'

type Order = { customer?: unknown; items?: { product?: unknown }[] | null; status?: unknown }

/** Checks again the "verified buyer" mark on a customer's reviews of the products ordered. */
const refresh = async (order: Order, req: PayloadRequest) => {
  const customer = relationId(order.customer)
  const products = (order.items ?? []).flatMap(({ product }) => relationId(product) ?? [])
  if (!customer || !products.length) return

  const { docs } = await req.payload.find({
    collection: 'reviews',
    depth: 0,
    pagination: false,
    req,
    select: { product: true, verifiedBuyer: true },
    where: { and: [{ customer: { equals: customer } }, { product: { in: products } }] },
  })

  for (const review of docs) {
    const verifiedBuyer = await hasBoughtProduct(customer, relationId(review.product)!, req)
    if (verifiedBuyer === Boolean(review.verifiedBuyer)) continue
    await req.payload.db.updateOne({
      id: review.id,
      collection: 'reviews',
      data: { verifiedBuyer },
      req,
      returning: false,
    })
  }
}

/** Customers often review before the order is marked as completed. */
export const syncVerifiedReviews: CollectionAfterChangeHook = async ({ doc, previousDoc, req }) => {
  const orders = [doc, previousDoc].filter((order) => order?.status === 'completed')
  for (const order of orders) await refresh(order, req)
  return doc
}

export const syncVerifiedReviewsAfterDelete: CollectionAfterDeleteHook = async ({ doc, req }) => {
  if (doc.status === 'completed') await refresh(doc, req)
  return doc
}
