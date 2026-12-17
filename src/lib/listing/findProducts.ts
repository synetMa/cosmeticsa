import type { Payload, Where } from 'payload'

import { productCardSelect } from '@/components/ProductCard/select'

import type { ListingFilters, SortKey } from './filters'
import { type FilterOption, type FilterOptions, withDescendants } from './options'

export const PAGE_SIZE = 24

/** What a page is about: its own category, its own brand, or products on sale. */
export type ListingScope = { brand: number } | { category: number } | { onSale: true } | null

const sorts: Record<SortKey, string[]> = {
  featured: ['-featured', '-createdAt', '-id'],
  newest: ['-createdAt', '-id'],
  'price-asc': ['displayPrice', '-id'],
  'price-desc': ['-displayPrice', '-id'],
  rating: ['-averageRating', '-reviewCount', '-id'],
}

/** Drops choices that do not exist, such as a deleted brand in an old link. */
export const keepKnownFilters = (
  filters: ListingFilters,
  options: FilterOptions,
): ListingFilters => {
  const known = (slugs: string[], list: FilterOption[]) =>
    slugs.filter((slug) => list.some((option) => option.slug === slug))

  return {
    ...filters,
    brands: known(filters.brands, options.brands),
    category: filters.category && (known([filters.category], options.categories)[0] ?? null),
    concerns: known(filters.concerns, options.concerns),
    skinTypes: known(filters.skinTypes, options.skinTypes),
  }
}

const buildWhere = (
  filters: ListingFilters,
  options: FilterOptions,
  scope: ListingScope,
): Where => {
  const and: Where[] = []
  const idsOf = (slugs: string[], list: FilterOption[]) =>
    list.filter(({ slug }) => slugs.includes(slug)).map(({ id }) => id)

  if (scope && 'onSale' in scope) and.push({ onSale: { equals: true } })
  if (scope && 'brand' in scope) and.push({ brand: { equals: scope.brand } })
  if (scope && 'category' in scope) {
    and.push({ categories: { in: withDescendants(options.categories, scope.category) } })
  }

  const category = options.categories.find(({ slug }) => slug === filters.category)
  if (category) {
    and.push({ categories: { in: withDescendants(options.categories, category.id) } })
  }

  // Two brands mean one or the other; a brand and a skin type mean both.
  if (filters.brands.length) and.push({ brand: { in: idsOf(filters.brands, options.brands) } })
  if (filters.concerns.length) {
    and.push({ concerns: { in: idsOf(filters.concerns, options.concerns) } })
  }
  if (filters.skinTypes.length) {
    and.push({ skinTypes: { in: idsOf(filters.skinTypes, options.skinTypes) } })
  }
  if (filters.offers.includes('sale')) and.push({ onSale: { equals: true } })
  if (filters.offers.includes('gift')) and.push({ giftIdea: { equals: true } })

  if (filters.query) {
    and.push({
      or: [
        { title: { like: filters.query } },
        { shortDescription: { like: filters.query } },
        { 'brand.title': { like: filters.query } },
      ],
    })
  }

  return { and }
}

type Args = {
  filters: ListingFilters
  limit?: number
  options: FilterOptions
  payload: Payload
  scope?: ListingScope
}

/** Published products matching the filters. A page past the end shows the last page. */
export const findProducts = async ({
  filters,
  limit = PAGE_SIZE,
  options,
  payload,
  scope = null,
}: Args) => {
  const find = (page: number) =>
    payload.find({
      collection: 'products',
      depth: 1,
      limit,
      overrideAccess: false,
      page,
      select: productCardSelect,
      sort: sorts[filters.sort],
      where: buildWhere(filters, options, scope),
    })

  const result = await find(filters.page)
  return filters.page > result.totalPages && result.totalDocs ? find(result.totalPages) : result
}
