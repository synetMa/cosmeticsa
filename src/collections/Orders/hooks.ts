import type { CollectionAfterChangeHook, CollectionBeforeChangeHook, PayloadRequest } from 'payload'

import { APIError } from 'payload'

import type { Order } from '@/payload-types'

import { relationId } from '@/lib/relationId'
import { moveStock } from '@/lib/stock'

type Item = NonNullable<Order['items']>[number]

const fail = (message: string): never => {
  throw new APIError(message, 400, undefined, true)
}

/** Name, size, reference and price as they are in the catalog now. */
const describe = async (item: Item, req: PayloadRequest): Promise<Item> => {
  const productID = relationId(item.product)
  if (!productID)
    return fail('Choisissez un produit pour chaque article. / Choose a product for each item.')

  const product = await req.payload.findByID({
    id: productID,
    collection: 'products',
    depth: 0,
    req,
    select: { enableVariants: true, priceInMAD: true, sku: true, title: true },
  })
  if (!product.enableVariants) {
    if (typeof product.priceInMAD !== 'number') {
      return fail(`${product.title} : prix manquant. / Price missing.`)
    }
    return {
      ...item,
      size: null,
      sku: product.sku,
      title: product.title,
      unitPrice: product.priceInMAD,
      variant: null,
    }
  }

  const variantID = relationId(item.variant)
  const variant = variantID
    ? await req.payload.findByID({ id: variantID, collection: 'variants', depth: 1, req })
    : null
  if (
    !variant ||
    relationId(variant.product) !== productID ||
    typeof variant.priceInMAD !== 'number'
  ) {
    return fail(`${product.title} : choisissez un format. / Choose a size.`)
  }

  return {
    ...item,
    size: variant.options
      .flatMap((option) => (typeof option === 'object' ? option.label : []))
      .join(', '),
    sku: variant.sku,
    title: product.title,
    unitPrice: variant.priceInMAD,
  }
}

/**
 * Copies names and prices into the order and adds them up. An item already in the order keeps
 * the price the customer accepted, whatever happens to the catalog.
 */
export const calculateOrder: CollectionBeforeChangeHook<Order> = async ({
  data,
  originalDoc,
  req,
}) => {
  const known = new Map((originalDoc?.items ?? []).map((item) => [item.id, item]))
  const items: Item[] = []

  for (const item of data.items ?? []) {
    const saved = item.id ? known.get(item.id) : undefined
    const isSame =
      saved &&
      relationId(saved.product) === relationId(item.product) &&
      relationId(saved.variant) === relationId(item.variant)

    items.push(
      isSame
        ? {
            ...item,
            size: saved.size,
            sku: saved.sku,
            title: saved.title,
            unitPrice: saved.unitPrice,
          }
        : await describe(item, req),
    )
  }
  if (!items.length) fail('Ajoutez au moins un article. / Add at least one item.')

  const subtotal = items.reduce(
    (sum, { quantity, unitPrice }) => sum + quantity * (unitPrice ?? 0),
    0,
  )
  const deliveryFee = data.deliveryFee ?? 0

  return { ...data, amount: subtotal + deliveryFee, currency: 'MAD', deliveryFee, items, subtotal }
}

export const updateStock: CollectionAfterChangeHook<Order> = async ({
  doc,
  operation,
  previousDoc,
  req,
}) => {
  await moveStock(operation === 'update' ? previousDoc : undefined, doc, req)
  return doc
}
