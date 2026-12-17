import type { Payload } from 'payload'

import type { Order, User } from '@/payload-types'

import { getDeliveryFee, toDeliverySettings } from '@/lib/delivery'
import { relationId } from '@/lib/relationId'
import { OutOfStockError } from '@/lib/stock'

import { checkCustomerDetails, type CustomerField } from './customerDetails'

/** Orders one phone number can place in an hour. Slows down fake orders. */
const MAX_PER_HOUR = 5

export type PlaceOrderResult =
  | { invalid: CustomerField[]; status: 'invalid' }
  | { isNew: boolean; order: Order; status: 'ok' }
  | { status: 'changed' | 'empty' | 'tooMany' | 'unavailable' }

type Input = {
  cartID?: unknown
  details?: unknown
  /** The total the customer saw when confirming, in centimes. */
  expectedTotal?: unknown
  /** Proves that a cart without account belongs to this visitor. */
  secret?: unknown
}

const findOrderOfCart = async (payload: Payload, cartID: number, phone: string) =>
  (
    await payload.find({
      collection: 'orders',
      depth: 0,
      limit: 1,
      where: { and: [{ cartID: { equals: cartID } }, { customerPhone: { equals: phone } }] },
    })
  ).docs[0]

/**
 * Turns a cart into a cash on delivery order. The browser only says which cart and who it is
 * for: prices, sizes, stock and delivery fee all come from the database.
 */
export const placeOrder = async (
  payload: Payload,
  user: null | User,
  input: Input,
): Promise<PlaceOrderResult> => {
  const { details, invalid } = checkCustomerDetails(input.details)
  if (invalid.length) return { invalid, status: 'invalid' }

  const cartID = Number(input.cartID)
  const secret = typeof input.secret === 'string' ? input.secret : ''
  if (!Number.isSafeInteger(cartID) || cartID <= 0 || (!user && !secret)) return { status: 'empty' }

  const {
    docs: [cart],
  } = await payload.find({
    collection: 'carts',
    depth: 0,
    limit: 1,
    where: {
      and: [
        { id: { equals: cartID } },
        {
          or: [
            ...(user ? [{ customer: { equals: user.id } }] : []),
            ...(secret
              ? [{ and: [{ secret: { equals: secret } }, { customer: { exists: false } }] }]
              : []),
          ],
        },
      ],
    },
  })
  const items = (cart?.items ?? []).flatMap(({ product, quantity, variant }) => {
    const productID = relationId(product)
    return productID ? [{ product: productID, quantity, variant: relationId(variant) }] : []
  })
  if (!cart || !items.length || items.length !== cart.items?.length) {
    // The first of two clicks already ordered this cart.
    const existing = cart ? undefined : await findOrderOfCart(payload, cartID, details.phone)
    if (existing) return { isNew: false, order: existing, status: 'ok' }
    return { status: cart?.items?.length ? 'unavailable' : 'empty' }
  }

  // Read the catalog as a visitor: unpublished products cannot be ordered.
  const asVisitor = { depth: 0, overrideAccess: false, pagination: false } as const
  const [products, variants] = await Promise.all([
    payload.find({
      ...asVisitor,
      collection: 'products',
      select: { enableVariants: true, inventory: true, priceInMAD: true },
      where: { id: { in: items.map(({ product }) => product) } },
    }),
    payload.find({
      ...asVisitor,
      collection: 'variants',
      select: { inventory: true, priceInMAD: true, product: true },
      where: { id: { in: items.flatMap(({ variant }) => variant ?? []) } },
    }),
  ])

  let subtotal = 0
  const wanted = new Map<string, number>()
  for (const { product: productID, quantity, variant: variantID } of items) {
    const product = products.docs.find(({ id }) => id === productID)
    const variant = variants.docs.find(
      ({ id, product: owner }) => id === variantID && relationId(owner) === productID,
    )
    const offer = product?.enableVariants ? variant : variantID ? undefined : product
    const key = `${productID}-${variantID ?? ''}`
    const total = (wanted.get(key) ?? 0) + quantity
    wanted.set(key, total)

    if (
      !offer ||
      typeof offer.priceInMAD !== 'number' ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      total > (offer.inventory ?? 0)
    ) {
      return { status: 'unavailable' }
    }
    subtotal += offer.priceInMAD * quantity
  }

  const settings = toDeliverySettings(await payload.findGlobal({ slug: 'delivery', depth: 0 }))
  const deliveryFee = getDeliveryFee(settings, subtotal)
  if (subtotal + deliveryFee !== input.expectedTotal) return { status: 'changed' }

  const { totalDocs: recent } = await payload.count({
    collection: 'orders',
    where: {
      and: [
        { customerPhone: { equals: details.phone } },
        { createdAt: { greater_than: new Date(Date.now() - 60 * 60 * 1000).toISOString() } },
      ],
    },
  })
  if (recent >= MAX_PER_HOUR) return { status: 'tooMany' }

  let order: Order
  try {
    order = await payload.create({
      collection: 'orders',
      data: {
        cartID,
        customer: user?.id,
        customerEmail: details.email || undefined,
        customerName: details.name,
        customerPhone: details.phone,
        deliveryFee,
        items,
        shippingAddress: { addressLine1: details.address },
        status: 'processing',
      },
      depth: 0,
    })
  } catch (error) {
    if (error instanceof OutOfStockError) return { status: 'unavailable' }
    const existing = await findOrderOfCart(payload, cartID, details.phone)
    if (existing) return { isNew: false, order: existing, status: 'ok' }
    throw error
  }

  try {
    await payload.delete({ id: cartID, collection: 'carts' })
  } catch (error) {
    payload.logger.error({ err: error, msg: `Cart ${cartID} was ordered but not removed` })
  }

  return { isNew: true, order, status: 'ok' }
}
