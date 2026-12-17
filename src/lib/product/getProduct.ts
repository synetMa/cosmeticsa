import type { Payload } from 'payload'

import type { Product, Variant } from '@/payload-types'

import { discountOf } from '@/lib/productStats'
import { relationId } from '@/lib/relationId'

import type { Offer, OptionGroup } from './offers'

export type ProductDetails = { groups: OptionGroup[]; offers: Offer[]; product: Product }

type Args = {
  /** Admin preview: unpublished changes are shown too. */
  draft?: boolean
  payload: Payload
  slug: string
}

const toOffer = (
  source: Pick<Product | Variant, 'compareAtPriceInMAD' | 'inventory' | 'priceInMAD'>,
  rest: Pick<Offer, 'key' | 'optionIDs' | 'variantID'>,
): Offer[] => {
  if (typeof source.priceInMAD !== 'number') return []
  const discountPercent = discountOf(source)

  return [
    {
      ...rest,
      compareAt: discountPercent ? source.compareAtPriceInMAD! : null,
      discountPercent,
      price: source.priceInMAD,
      stock: Math.max(0, source.inventory ?? 0),
    },
  ]
}

/** A published product with its sizes in the order chosen in the admin. */
export const getProduct = async ({
  draft = false,
  payload,
  slug,
}: Args): Promise<null | ProductDetails> => {
  const { docs } = await payload.find({
    collection: 'products',
    depth: 1,
    draft,
    limit: 1,
    overrideAccess: draft,
    pagination: false,
    where: { slug: { equals: slug } },
  })
  const product = docs[0]
  if (!product) return null

  if (!product.enableVariants) {
    return {
      groups: [],
      offers: toOffer(product, { key: '', optionIDs: [], variantID: null }),
      product,
    }
  }

  const typeIDs = (product.variantTypes ?? []).flatMap((item) => relationId(item) ?? [])
  const [variants, types, options] = await Promise.all([
    payload.find({
      collection: 'variants',
      depth: 0,
      draft,
      overrideAccess: draft,
      pagination: false,
      where: { product: { equals: product.id } },
    }),
    payload.find({
      collection: 'variantTypes',
      depth: 0,
      joins: false,
      overrideAccess: false,
      pagination: false,
      where: { id: { in: typeIDs } },
    }),
    payload.find({
      collection: 'variantOptions',
      depth: 0,
      overrideAccess: false,
      pagination: false,
      sort: '_variantOptions_options_order',
      where: { variantType: { in: typeIDs } },
    }),
  ])

  const position = new Map(options.docs.map(({ id }, index) => [id, index]))
  const byPosition = (a: number, b: number) => position.get(a)! - position.get(b)!
  const offers = variants.docs
    .flatMap((variant) => {
      const optionIDs = variant.options
        .flatMap((item) => relationId(item) ?? [])
        .filter((id) => position.has(id))
        .sort(byPosition)
      const key = optionIDs
        .map((id) => options.docs.find((option) => option.id === id)!.value)
        .join('_')

      return optionIDs.length ? toOffer(variant, { key, optionIDs, variantID: variant.id }) : []
    })
    .sort((a, b) => {
      const index = a.optionIDs.findIndex((id, at) => id !== b.optionIDs[at])
      return index < 0
        ? 0
        : byPosition(a.optionIDs[index], b.optionIDs[index] ?? a.optionIDs[index])
    })

  const used = new Set(offers.flatMap(({ optionIDs }) => optionIDs))
  const groups = typeIDs.flatMap((typeID) => {
    const type = types.docs.find(({ id }) => id === typeID)
    const choices = options.docs
      .filter((option) => relationId(option.variantType) === typeID && used.has(option.id))
      .map(({ id, label }) => ({ id, label }))

    return type && choices.length ? [{ id: type.id, label: type.label, options: choices }] : []
  })

  return { groups, offers, product }
}
