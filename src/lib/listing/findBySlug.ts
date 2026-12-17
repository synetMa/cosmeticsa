import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

/** Reads a category or brand once per request, for the page and its metadata. */
export const findBySlug = cache(
  async <T extends 'brands' | 'categories'>(collection: T, slug: string) => {
    const payload = await getPayload({ config: configPromise })
    const { docs } = await payload.find({
      collection,
      depth: 1,
      limit: 1,
      overrideAccess: false,
      pagination: false,
      where: { slug: { equals: decodeURIComponent(slug) } },
    })

    return docs[0] ?? null
  },
)
