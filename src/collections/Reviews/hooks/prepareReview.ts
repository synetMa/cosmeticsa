import type { CollectionBeforeValidateHook } from 'payload'

import { APIError } from 'payload'

import { checkRole } from '@/access/utilities'
import { hasBoughtProduct } from '@/lib/verifiedBuyer'
import { relationId } from '@/lib/relationId'

/** "Salma Bennani" → "Salma B.", so full names are never published. */
const publicName = (name: null | string | undefined): string => {
  const [first, ...rest] = (name ?? '').trim().split(/\s+/)
  const last = rest.at(-1)
  return first ? `${first}${last ? ` ${last[0].toUpperCase()}.` : ''}` : 'Client'
}

/**
 * Decides everything a customer must not choose: who wrote the review, its approval status and
 * whether the buyer is verified.
 */
export const prepareReview: CollectionBeforeValidateHook = async ({
  data,
  operation,
  originalDoc,
  req,
}) => {
  if (!data) return data
  const { payload, user } = req
  const isCustomer = Boolean(user) && !checkRole(['admin'], user)

  if (operation === 'create' && isCustomer && user) {
    data.customer = user.id
    data.status = 'pending'
    data.authorName = publicName(user.name)

    const product = relationId(data.product)
    const { totalDocs } = await payload.count({
      collection: 'products',
      overrideAccess: false,
      req,
      where: { id: { equals: product ?? 0 } },
    })
    if (!totalDocs) throw new APIError('Produit introuvable.', 400, undefined, true)

    const photos = ((data.photos ?? []) as unknown[]).map(relationId)
    if (photos.length) {
      const owned = await payload.count({
        collection: 'review-photos',
        req,
        where: {
          and: [{ id: { in: photos.filter(Boolean) } }, { owner: { equals: user.id } }],
        },
      })
      if (owned.totalDocs !== new Set(photos).size) {
        throw new APIError('Photo non autorisée.', 403, undefined, true)
      }
    }
  }

  const customer = relationId(data.customer ?? originalDoc?.customer)
  const product = relationId(data.product ?? originalDoc?.product)
  data.verifiedBuyer = Boolean(
    customer && product && (await hasBoughtProduct(customer, product, req)),
  )

  return data
}
