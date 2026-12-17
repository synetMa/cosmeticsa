import type { Payload } from 'payload'

import type { Product } from '@/payload-types'

import { productCardSelect } from '@/components/ProductCard/select'
import { relationId } from '@/lib/relationId'

const MAX = 8

/** Products chosen in the admin, completed with others from the same categories. */
export const getRelatedProducts = async (payload: Payload, product: Product) => {
  const chosen = (product.relatedProducts ?? []).flatMap((item) => relationId(item) ?? [])
  const categories = product.categories.flatMap((item) => relationId(item) ?? [])
  const options = {
    collection: 'products',
    depth: 1,
    limit: MAX,
    overrideAccess: false,
    pagination: false,
    select: productCardSelect,
  } as const

  const first = chosen.length
    ? (await payload.find({ ...options, where: { id: { in: chosen } } })).docs.sort(
        (a, b) => chosen.indexOf(a.id) - chosen.indexOf(b.id),
      )
    : []
  if (first.length >= MAX) return first

  const { docs } = await payload.find({
    ...options,
    limit: MAX - first.length,
    sort: ['-featured', '-createdAt', '-id'],
    where: {
      and: [
        { categories: { in: categories } },
        { id: { not_in: [product.id, ...first.map(({ id }) => id)] } },
      ],
    },
  })

  return [...first, ...docs]
}
