import type { Payload } from 'payload'

import type { User } from '@/payload-types'

/** A customer's own saved addresses, newest first. */
export const findAddresses = async (payload: Payload, user: User) =>
  (
    await payload.find({
      collection: 'addresses',
      depth: 0,
      limit: 20,
      overrideAccess: false,
      sort: '-updatedAt',
      user,
      where: { customer: { equals: user.id } },
    })
  ).docs.map(({ id, name, addressLine1, phone }) => ({ id, name, address: addressLine1, phone }))
