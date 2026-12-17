import type { PostgresAdapter } from '@payloadcms/db-postgres'
import type { PayloadRequest } from 'payload'

import { sql } from '@payloadcms/db-postgres'
import { APIError } from 'payload'

import {
  getVariantStats,
  saveProductStats,
  saveToLatestVersion,
  summarizeOffers,
} from './productStats'
import { relationId } from './relationId'

type OrderLike = {
  items?: { product?: unknown; quantity?: null | number; variant?: unknown }[] | null
  status?: null | string
}
type Change = { product: number; quantity: number; variant?: number }

/** Cancelled and returned orders give their items back. */
const givesBack = ['cancelled', 'refunded']

export class OutOfStockError extends APIError {
  constructor() {
    super(
      'Stock insuffisant pour cette commande. / Not enough stock for this order.',
      409,
      undefined,
      true,
    )
  }
}

const collect = (order: OrderLike | undefined, sign: number, changes: Map<string, Change>) => {
  if (!order || givesBack.includes(order.status ?? '')) return
  for (const item of order.items ?? []) {
    const product = relationId(item.product)
    if (!product) continue
    const variant = relationId(item.variant)
    const key = `${product}-${variant ?? ''}`
    const quantity = (changes.get(key)?.quantity ?? 0) + sign * (item.quantity ?? 0)
    changes.set(key, { product, quantity, variant })
  }
}

/**
 * Takes the items of an order out of stock, or puts them back. Products are locked until the
 * order is saved, so two orders can never take the same last item.
 */
export const moveStock = async (
  before: OrderLike | undefined,
  after: OrderLike,
  req: PayloadRequest,
): Promise<void> => {
  const changes = new Map<string, Change>()
  collect(after, 1, changes)
  collect(before, -1, changes)
  const moved = [...changes.values()].filter(({ quantity }) => quantity !== 0)
  if (!moved.length) return

  const products = [...new Set(moved.map(({ product }) => product))].sort((a, b) => a - b)
  const adapter = req.payload.db as unknown as PostgresAdapter
  const session = req.transactionID ? adapter.sessions[await req.transactionID] : undefined
  if (!session) throw new Error('Stock can only change inside a transaction')
  const ids = sql.join(
    products.map((id) => sql`${id}`),
    sql`, `,
  )
  // NO KEY: saving the order already holds a shared lock on these rows, and a full lock
  // would make two simultaneous orders wait for each other forever.
  await session.db.execute(
    sql`SELECT id FROM products WHERE id IN (${ids}) ORDER BY id FOR NO KEY UPDATE`,
  )

  for (const { product, quantity, variant } of moved) {
    const collection = variant ? 'variants' : 'products'
    const id = variant ?? product
    const updated = await req.payload.db.updateOne({
      collection,
      data: { inventory: { $inc: -quantity } },
      options: { atomic: true },
      req,
      where: {
        and: [
          { id: { equals: id } },
          ...(quantity > 0 ? [{ inventory: { greater_than_equal: quantity } }] : []),
        ],
      },
    })
    if (!updated) {
      // A product deleted since the order has no stock to put back.
      if (quantity < 0) continue
      throw new OutOfStockError()
    }

    const inventory = updated.inventory as number
    await saveToLatestVersion(collection, id, { inventory }, req)
    if (!variant) await saveProductStats(product, summarizeOffers([updated]), req)
  }

  for (const product of new Set(moved.flatMap((item) => (item.variant ? [item.product] : [])))) {
    await saveProductStats(product, await getVariantStats(product, req), req)
  }
}
