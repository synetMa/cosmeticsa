import configPromise from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import { toDeliverySettings } from './delivery'

/** Delivery prices to display. Placing an order reads them again from the database. */
export const getDelivery = unstable_cache(
  async () => {
    const payload = await getPayload({ config: configPromise })
    return toDeliverySettings(await payload.findGlobal({ slug: 'delivery', depth: 0 }))
  },
  ['delivery'],
  { tags: ['global_delivery'] },
)
