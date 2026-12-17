import type { Payload } from 'payload'

import type { Order, User } from '@/payload-types'

export const findOrders = async (payload: Payload, user: User, limit = 100): Promise<Order[]> =>
  (
    await payload.find({
      collection: 'orders',
      depth: 0,
      limit,
      overrideAccess: false,
      sort: '-createdAt',
      user,
      where: { customer: { equals: user.id } },
    })
  ).docs

/** One order, for the customer who placed it or a visitor holding its private link. */
export const findOrder = async (
  payload: Payload,
  { id, token, user }: { id: string; token?: string; user: null | User },
): Promise<null | Order> => {
  if (!/^\d{1,9}$/.test(id) || (!user && !token)) return null

  const { docs } = await payload.find({
    collection: 'orders',
    // Products and sizes, for their photo and link.
    depth: 2,
    limit: 1,
    where: {
      and: [
        { id: { equals: Number(id) } },
        {
          or: [
            ...(user ? [{ customer: { equals: user.id } }] : []),
            ...(token ? [{ accessToken: { equals: token } }] : []),
          ],
        },
      ],
    },
  })

  return docs[0] ?? null
}
