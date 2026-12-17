// @vitest-environment node
import type { Payload } from 'payload'

import { getPayload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import {
  emptyFilters,
  getListingHref,
  type ListingFilters,
  parseFilters,
} from '@/lib/listing/filters'
import { findProducts, keepKnownFilters, type ListingScope } from '@/lib/listing/findProducts'
import { type FilterOptions, loadFilterOptions } from '@/lib/listing/options'
import { subscribe } from '@/lib/subscribe'
import config from '@/payload.config'

import { resetDatabase } from './resetDatabase'

let payload: Payload
let options: FilterOptions
const ids: Record<string, number> = {}

const search = async (
  filters: Partial<ListingFilters> = {},
  scope: ListingScope = null,
  limit?: number,
) => {
  const result = await findProducts({
    filters: { ...emptyFilters, ...filters },
    limit,
    options,
    payload,
    scope,
  })
  return {
    names: result.docs.map(({ title }) => title),
    page: result.page,
    total: result.totalDocs,
  }
}

beforeAll(async () => {
  payload = await getPayload({ config })
  await resetDatabase(payload)

  const named = async (
    collection: 'brands' | 'categories' | 'concerns' | 'skin-types',
    title: string,
    data = {},
  ) => {
    ids[title] = (await payload.create({ collection, data: { title, ...data } as never })).id
  }
  for (const title of ['Alpha', 'Beta']) await named('brands', title)
  await named('categories', 'Soin')
  await named('categories', 'Sérums', { parent: ids.Soin })
  await named('categories', 'Corps')
  for (const title of ['Éclat', 'Sécheresse']) await named('concerns', title)
  for (const title of ['Sèche', 'Mixte']) await named('skin-types', title)
  ids.image = (
    await payload.create({
      collection: 'media',
      data: { alt: 'Test' },
      file: {
        name: 'listing-test.svg',
        data: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>'),
        mimetype: 'image/svg+xml',
        size: 62,
      },
    })
  ).id

  const product = async (title: string, data: object, rating?: number) => {
    const { id } = await payload.create({
      collection: 'products',
      data: {
        _status: 'published',
        brand: ids.Alpha,
        categories: [ids.Corps],
        gallery: [{ image: ids.image }],
        inventory: 1,
        priceInMAD: 10000,
        title,
        ...data,
      } as never,
    })
    if (rating) {
      await payload.create({
        collection: 'reviews',
        data: { authorName: 'A', product: id, rating, status: 'approved', text: 'x' },
      })
    }
  }

  await product(
    'Sérum',
    {
      brand: ids.Beta,
      categories: [ids['Sérums']],
      compareAtPriceInMAD: 40000,
      concerns: [ids['Éclat'], ids['Sécheresse']],
      priceInMAD: 30000,
      skinTypes: [ids['Sèche'], ids.Mixte],
    },
    3,
  )
  await product(
    'Crème',
    {
      categories: [ids.Soin, ids.Corps],
      concerns: [ids['Sécheresse']],
      featured: true,
      priceInMAD: 20000,
      skinTypes: [ids['Sèche']],
    },
    5,
  )
  await product('Savon', { giftIdea: true })
  await product('Brouillon', { _status: 'draft', featured: true })

  options = await loadFilterOptions(payload)
}, 120_000)

afterAll(async () => {
  if (!payload) return
  await payload.delete({ collection: 'media', where: {} })
  await payload.destroy()
})

describe('filters in the address', () => {
  it('are read and written back the same way', () => {
    const href =
      '/shop?q=doux&categorie=soin&marque=alpha&marque=beta&offre=cadeau&offre=promo&tri=note&page=2'
    const params: Record<string, string | string[]> = {}
    new URL(href, 'http://x').searchParams.forEach((value, key) => {
      params[key] = [...[params[key] ?? []].flat(), value]
    })
    expect(getListingHref('/shop', parseFilters(params))).toBe(href)
  })

  it('ignore nonsense', () => {
    const filters = parseFilters({
      categorie: 'x',
      marque: ['zzz', 'alpha'],
      page: '-3',
      tri: 'DROP',
    })
    expect(keepKnownFilters(filters, options)).toEqual({ ...emptyFilters, brands: ['alpha'] })
    expect(getListingHref('/shop', emptyFilters)).toBe('/shop')
  })
})

describe('product listing', () => {
  it('lists published products, featured first', async () => {
    expect(await search()).toEqual({ names: ['Crème', 'Savon', 'Sérum'], page: 1, total: 3 })
  })

  it('includes products of subcategories', async () => {
    expect((await search({ category: 'soin' })).names.sort()).toEqual(['Crème', 'Sérum'])
    expect((await search({}, { category: ids.Soin })).total).toBe(2)
    expect((await search({ category: 'serums' })).names).toEqual(['Sérum'])
  })

  it('counts a product once when it matches several choices', async () => {
    const both = { concerns: ['eclat', 'secheresse'], skinTypes: ['seche', 'mixte'] }
    const result = await search(both)
    expect(result.total).toBe(2)
    expect(result.names.sort()).toEqual(['Crème', 'Sérum'])
  })

  it('combines filters', async () => {
    expect((await search({ brands: ['alpha', 'beta'] })).total).toBe(3)
    expect((await search({ brands: ['alpha'], skinTypes: ['seche'] })).names).toEqual(['Crème'])
    expect((await search({ brands: ['beta'], offers: ['sale'] })).names).toEqual(['Sérum'])
    expect((await search({ offers: ['gift'] }, { brand: ids.Alpha })).names).toEqual(['Savon'])
    expect((await search({ offers: ['gift', 'sale'] })).total).toBe(0)
    expect((await search({}, { onSale: true })).names).toEqual(['Sérum'])
  })

  it('sorts by price, rating and date, with unrated products last', async () => {
    expect((await search({ sort: 'price-asc' })).names).toEqual(['Savon', 'Crème', 'Sérum'])
    expect((await search({ sort: 'price-desc' })).names).toEqual(['Sérum', 'Crème', 'Savon'])
    expect((await search({ sort: 'rating' })).names).toEqual(['Crème', 'Sérum', 'Savon'])
    expect((await search({ sort: 'newest' })).names).toEqual(['Savon', 'Crème', 'Sérum'])
  })

  it('searches names and brands', async () => {
    expect((await search({ query: 'crème' })).names).toEqual(['Crème'])
    expect((await search({ query: 'beta' })).names).toEqual(['Sérum'])
  })

  it('splits results into pages without repeating any', async () => {
    const pages = await Promise.all([1, 2, 3].map((page) => search({ page }, null, 1)))
    expect(new Set(pages.flatMap(({ names }) => names)).size).toBe(3)
    expect(await search({ page: 99 }, null, 2)).toMatchObject({ page: 2, total: 3 })
  })
})

describe('newsletter', () => {
  it('saves an address once and refuses invalid ones', async () => {
    expect(await subscribe(payload, ' Salma@Example.com ')).toBe('ok')
    expect(await subscribe(payload, 'salma@example.com')).toBe('ok')
    expect(await subscribe(payload, 'salma@')).toBe('invalid')
    expect(await subscribe(payload, null)).toBe('invalid')
    const results = await Promise.all([1, 2, 3].map(() => subscribe(payload, 'x@example.com')))
    expect(results).toEqual(['ok', 'ok', 'ok'])
    const { docs } = await payload.find({ collection: 'subscribers', sort: 'id' })
    expect(docs.map(({ email }) => email).sort()).toEqual(['salma@example.com', 'x@example.com'])
  })

  it('keeps the list private', async () => {
    await expect(
      payload.find({ collection: 'subscribers', overrideAccess: false }),
    ).rejects.toThrow()
    await expect(
      payload.create({
        collection: 'subscribers',
        data: { email: 'y@example.com' },
        overrideAccess: false,
      }),
    ).rejects.toThrow()
  })
})
