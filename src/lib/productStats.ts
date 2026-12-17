import type { PayloadRequest } from 'payload'

type ID = number | string

type Offer = {
  compareAtPriceInMAD?: null | number
  inventory?: null | number
  priceInMAD?: null | number
}

export type PriceStats = {
  discountPercent: number
  displayCompareAtPrice: null | number
  displayPrice: null | number
  inStock: boolean
  onSale: boolean
}

export type RatingStats = {
  /** 0 when the product has no approved review. */
  averageRating: number
  reviewCount: number
}

export const discountOf = ({ compareAtPriceInMAD, priceInMAD }: Offer): number =>
  priceInMAD && compareAtPriceInMAD && compareAtPriceInMAD > priceInMAD
    ? Math.round((1 - priceInMAD / compareAtPriceInMAD) * 100)
    : 0

/**
 * What a product card needs, from a product's offers (its sizes, or the product itself).
 * The displayed price is the cheapest offer; the discount is the largest one available.
 */
export const summarizeOffers = (offers: Offer[]): PriceStats => {
  const priced = offers.filter((offer) => typeof offer.priceInMAD === 'number')
  const cheapest = priced.reduce<Offer | undefined>(
    (best, offer) => (!best || offer.priceInMAD! < best.priceInMAD! ? offer : best),
    undefined,
  )
  const discountPercent = Math.max(0, ...priced.map(discountOf))

  return {
    discountPercent,
    displayCompareAtPrice:
      cheapest && discountOf(cheapest) > 0 ? cheapest.compareAtPriceInMAD! : null,
    displayPrice: cheapest?.priceInMAD ?? null,
    inStock: priced.some((offer) => (offer.inventory ?? 0) > 0),
    onSale: discountPercent > 0,
  }
}

export const getVariantStats = async (productID: ID, req: PayloadRequest): Promise<PriceStats> => {
  const { docs } = await req.payload.find({
    collection: 'variants',
    depth: 0,
    pagination: false,
    req,
    select: { compareAtPriceInMAD: true, inventory: true, priceInMAD: true },
    where: {
      and: [{ product: { equals: productID } }, { _status: { equals: 'published' } }],
    },
  })

  return summarizeOffers(docs)
}

export const getRatingStats = async (productID: ID, req: PayloadRequest): Promise<RatingStats> => {
  const { docs } = await req.payload.find({
    collection: 'reviews',
    depth: 0,
    pagination: false,
    req,
    select: { rating: true },
    where: { and: [{ product: { equals: productID } }, { status: { equals: 'approved' } }] },
  })
  const total = docs.reduce((sum, { rating }) => sum + rating, 0)

  return {
    averageRating: docs.length ? Math.round((total / docs.length) * 10) / 10 : 0,
    reviewCount: docs.length,
  }
}

/**
 * Writes calculated values straight to the product and to its latest version. A normal update
 * would publish any unfinished draft of the product and add a version for every review.
 */
export const saveProductStats = async (
  productID: ID,
  stats: Partial<PriceStats & RatingStats>,
  req: PayloadRequest,
): Promise<void> => {
  const { payload } = req
  await payload.db.updateOne({
    id: productID,
    collection: 'products',
    data: stats,
    req,
    returning: false,
  })

  await saveToLatestVersion('products', productID, stats, req)
}

/** Keeps the version open in the admin in step, so saving it later does not restore old values. */
export const saveToLatestVersion = async (
  collection: 'products' | 'variants',
  id: ID,
  data: Record<string, unknown>,
  req: PayloadRequest,
): Promise<void> => {
  const { db } = req.payload
  const { docs } = await db.findVersions<Record<string, unknown>>({
    collection,
    limit: 1,
    pagination: false,
    req,
    sort: '-updatedAt',
    where: { and: [{ parent: { equals: id } }, { latest: { equals: true } }] },
  })
  if (!docs[0]) return

  await db.updateVersion({
    id: docs[0].id,
    collection,
    req,
    returning: false,
    versionData: { version: data } as never,
  })
}
