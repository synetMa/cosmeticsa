/** Filters of the product pages, and how they are written in the address. Safe in the browser. */

export const sortKeys = ['featured', 'newest', 'price-asc', 'price-desc', 'rating'] as const
export type SortKey = (typeof sortKeys)[number]

export const offerKeys = ['sale', 'gift'] as const
export type OfferKey = (typeof offerKeys)[number]

export type ListingFilters = {
  brands: string[]
  category: null | string
  concerns: string[]
  offers: OfferKey[]
  page: number
  query: string
  skinTypes: string[]
  sort: SortKey
}

export type SearchParams = Record<string, string | string[] | undefined>

export const emptyFilters: ListingFilters = {
  brands: [],
  category: null,
  concerns: [],
  offers: [],
  page: 1,
  query: '',
  skinTypes: [],
  sort: 'featured',
}

/** Words used in the address, in French like the rest of the site. */
const sortWords: Record<SortKey, string> = {
  featured: 'selection',
  newest: 'nouveautes',
  'price-asc': 'prix-croissant',
  'price-desc': 'prix-decroissant',
  rating: 'note',
}
const offerWords: Record<OfferKey, string> = { gift: 'cadeau', sale: 'promo' }

const listOf = (value: string | string[] | undefined): string[] => [
  ...new Set([value ?? []].flat().filter(Boolean)),
]

export const parseFilters = (params: SearchParams): ListingFilters => {
  const [page] = listOf(params.page)
  const [sort] = listOf(params.tri)
  const offers = listOf(params.offre)

  return {
    brands: listOf(params.marque),
    category: listOf(params.categorie)[0] ?? null,
    concerns: listOf(params.besoin),
    offers: offerKeys.filter((key) => offers.includes(offerWords[key])),
    page: /^[1-9]\d{0,4}$/.test(page ?? '') ? Number(page) : 1,
    query: (listOf(params.q)[0] ?? '').trim().slice(0, 100),
    skinTypes: listOf(params.peau),
    sort: sortKeys.find((key) => sortWords[key] === sort) ?? 'featured',
  }
}

/** Address of a product page with these filters. The same choices always give the same address. */
export const getListingHref = (path: string, filters: ListingFilters): string => {
  const params = new URLSearchParams()
  const add = (name: string, values: string[]) =>
    [...values].sort().forEach((value) => params.append(name, value))

  if (filters.query) params.set('q', filters.query)
  if (filters.category) params.set('categorie', filters.category)
  add('marque', filters.brands)
  add('besoin', filters.concerns)
  add('peau', filters.skinTypes)
  add(
    'offre',
    filters.offers.map((key) => offerWords[key]),
  )
  if (filters.sort !== 'featured') params.set('tri', sortWords[filters.sort])
  if (filters.page > 1) params.set('page', String(filters.page))

  const search = params.toString()
  return search ? `${path}?${search}` : path
}

export const countFilters = ({
  brands,
  category,
  concerns,
  offers,
  skinTypes,
}: ListingFilters): number =>
  (category ? 1 : 0) + brands.length + concerns.length + offers.length + skinTypes.length
