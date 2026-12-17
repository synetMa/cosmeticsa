import type { ProductsSelect } from '@/payload-types'

/** What a card needs. Use with `depth: 1` so the brand, badge and image are filled in. */
export const productCardSelect = {
  averageRating: true,
  badge: true,
  brand: true,
  discountPercent: true,
  displayCompareAtPrice: true,
  displayPrice: true,
  enableVariants: true,
  gallery: true,
  inStock: true,
  inventory: true,
  reviewCount: true,
  slug: true,
  title: true,
} as const satisfies ProductsSelect
