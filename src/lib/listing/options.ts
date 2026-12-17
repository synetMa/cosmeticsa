import configPromise from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload, type Payload } from 'payload'

import { navigationTag } from '@/hooks/revalidateNavigation'

export type FilterOption = { id: number; slug: string; title: string }
export type CategoryOption = { level: number; parent: null | number } & FilterOption

export type FilterOptions = {
  brands: FilterOption[]
  categories: CategoryOption[]
  concerns: FilterOption[]
  skinTypes: FilterOption[]
}

/** Everything a shopper can filter by. A new brand or concern appears here by itself. */
export const loadFilterOptions = async (payload: Payload): Promise<FilterOptions> => {
  const list = async (collection: 'brands' | 'concerns' | 'skin-types', sort: string) =>
    (
      await payload.find({
        collection,
        depth: 0,
        overrideAccess: false,
        pagination: false,
        select: { slug: true, title: true },
        sort,
      })
    ).docs.map(({ id, slug, title }) => ({ id, slug, title }))

  const [brands, concerns, skinTypes, categories] = await Promise.all([
    list('brands', 'title'),
    list('concerns', '_order'),
    list('skin-types', '_order'),
    payload.find({
      collection: 'categories',
      depth: 0,
      overrideAccess: false,
      pagination: false,
      select: { parent: true, slug: true, title: true },
      sort: '_order',
    }),
  ])

  const tree = (parent: null | number, level = 0): CategoryOption[] =>
    categories.docs
      .filter((category) => (category.parent ?? null) === parent)
      .flatMap(({ id, slug, title }) => [
        { id, level, parent, slug, title },
        ...tree(id, level + 1),
      ])

  return { brands, categories: tree(null), concerns, skinTypes }
}

export const getFilterOptions = unstable_cache(
  async () => loadFilterOptions(await getPayload({ config: configPromise })),
  ['filter-options'],
  { tags: [navigationTag] },
)

/** A category and everything inside it. The list is in tree order, so children follow parents. */
export const withDescendants = (categories: CategoryOption[], id: number): number[] => {
  const ids = new Set([id])
  for (const category of categories) {
    if (category.parent !== null && ids.has(category.parent)) ids.add(category.id)
  }
  return [...ids]
}
