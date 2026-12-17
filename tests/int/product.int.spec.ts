// @vitest-environment node
import type { Payload } from 'payload'

import { getPayload } from 'payload'
import sharp from 'sharp'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import type { User } from '@/payload-types'

import { getProduct } from '@/lib/product/getProduct'
import { getRelatedProducts } from '@/lib/product/getRelatedProducts'
import { getInitialOffer, type Offer, pickOffer } from '@/lib/product/offers'
import { cleanReviewFilters, emptyReviewFilters, type ReviewFilters } from '@/lib/reviews/filters'
import { countRatings, findReviews } from '@/lib/reviews/findReviews'
import { formatReviewDate } from '@/lib/reviews/formatReviewDate'
import { createReview, voteReview } from '@/lib/reviews/writeReview'
import config from '@/payload.config'

import { resetDatabase } from './resetDatabase'

let payload: Payload
const ids: Record<string, number> = {}
const users: Record<string, User> = {}
const media: number[] = []

const product = (title: string, data: object = {}) =>
  payload.create({
    collection: 'products',
    data: {
      _status: 'published',
      brand: ids.brand,
      categories: [ids.category],
      gallery: [{ image: ids.image }],
      inventory: 3,
      priceInMAD: 10000,
      title,
      ...data,
    } as never,
  })

const photo = async (type = 'image/jpeg') => {
  const data = await sharp({ create: { background: '#abc', channels: 3, height: 20, width: 30 } })
    .jpeg()
    .toBuffer()
  return new File([new Uint8Array(data)], 'ma photo.jpg', { type })
}

beforeAll(async () => {
  payload = await getPayload({ config })
  await resetDatabase(payload)

  for (const name of ['Admin Test', 'Salma Bennani', 'Yasmine Alami']) {
    const key = name.split(' ')[0].toLowerCase()
    users[key] = {
      ...(await payload.create({
        collection: 'users',
        data: {
          name,
          email: `${key}@example.com`,
          password: 'only-for-this-test',
          roles: [key === 'admin' ? 'admin' : 'customer'],
        },
      })),
      collection: 'users',
    } as User
  }

  ids.image = (
    await payload.create({
      collection: 'media',
      data: { alt: 'Test' },
      file: {
        name: 'product-test.svg',
        data: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>'),
        mimetype: 'image/svg+xml',
        size: 62,
      },
    })
  ).id
  media.push(ids.image)
  ids.brand = (await payload.create({ collection: 'brands', data: { title: 'M' } as never })).id
  ids.category = (
    await payload.create({ collection: 'categories', data: { title: 'C' } as never })
  ).id
  ids.other = (await payload.create({ collection: 'categories', data: { title: 'D' } as never })).id

  const type = await payload.create({
    collection: 'variantTypes',
    data: { name: 'contenance', label: 'Contenance' },
  })
  for (const label of ['50 ml', '100 ml', '200 ml']) {
    ids[label] = (
      await payload.create({
        collection: 'variantOptions',
        data: { label, value: label.replace(' ', '-'), variantType: type.id },
      })
    ).id
  }
  ids.sized = (
    await product('Lait', {
      enableVariants: true,
      inventory: undefined,
      priceInMAD: undefined,
      variantTypes: [type.id],
    })
  ).id
  const size = (label: string, data: object) =>
    payload.create({
      collection: 'variants',
      data: { _status: 'published', options: [ids[label]], product: ids.sized, ...data } as never,
    })
  // Created out of order on purpose: the page follows the order of the options.
  await size('100 ml', { compareAtPriceInMAD: 20000, inventory: 4, priceInMAD: 15000 })
  await size('50 ml', { inventory: 0, priceInMAD: 9000 })
  await size('200 ml', { _status: 'draft', inventory: 9, priceInMAD: 25000 })

  ids.simple = (await product('Savon')).id
  ids.hidden = (await product('Secret', { _status: 'draft' })).id
}, 120_000)

afterAll(async () => {
  if (!payload) return
  await payload.delete({ collection: 'review-photos', where: {} })
  await payload.delete({ collection: 'media', where: { id: { in: media } } })
  await payload.destroy()
})

describe('product page', () => {
  it('lists published sizes in order, with their own price, discount and stock', async () => {
    const { groups, offers } = (await getProduct({ payload, slug: 'lait' }))!
    expect(groups.map(({ label, options }) => [label, options.map((o) => o.label)])).toEqual([
      ['Contenance', ['50 ml', '100 ml']],
    ])
    expect(offers.map(({ key, price, stock }) => [key, price, stock])).toEqual([
      ['50-ml', 9000, 0],
      ['100-ml', 15000, 4],
    ])
    expect(offers[1]).toMatchObject({ compareAt: 20000, discountPercent: 25 })
    expect(getInitialOffer(offers)?.key).toBe('100-ml')
    expect(getInitialOffer(offers, '50-ml')?.key).toBe('50-ml')
    expect(getInitialOffer(offers, 'rien')?.key).toBe('100-ml')
  })

  it('works without sizes and hides drafts from visitors', async () => {
    const simple = (await getProduct({ payload, slug: 'savon' }))!
    expect(simple).toMatchObject({ groups: [], offers: [{ price: 10000, variantID: null }] })
    expect(await getProduct({ payload, slug: 'secret' })).toBeNull()
    expect(await getProduct({ draft: true, payload, slug: 'secret' })).not.toBeNull()
  })

  it('keeps the other choices when one option changes', () => {
    const offer = (key: string, optionIDs: number[], stock = 1): Offer => ({
      compareAt: null,
      discountPercent: 0,
      key,
      optionIDs,
      price: 1,
      stock,
      variantID: 1,
    })
    const offers = [offer('s-red', [1, 10]), offer('l-red', [2, 10], 0), offer('l-blue', [2, 11])]
    expect(pickOffer(offers, offers[0], 2)?.key).toBe('l-red')
    expect(pickOffer(offers, offers[0], 11)?.key).toBe('l-blue')
    expect(pickOffer(offers, undefined, 2)?.key).toBe('l-blue')
  })

  it('shows chosen related products first, then others of the category', async () => {
    const far = await product('Loin', { categories: [ids.other] })
    const saved = await payload.update({
      id: ids.simple,
      collection: 'products',
      data: { relatedProducts: [far.id, ids.hidden] },
    })
    const related = await getRelatedProducts(payload, saved)
    expect(related.map(({ title }) => title)).toEqual(['Loin', 'Lait'])
  })
})

describe('reviews on the page', () => {
  const list = async (filters: Partial<ReviewFilters> = {}, page = 1, user?: User) =>
    findReviews({
      filters: { ...emptyReviewFilters, ...filters },
      page,
      payload,
      product: ids.simple,
      user,
    })

  it('are saved as pending with private photos, once per customer', async () => {
    const input = { product: ids.simple, rating: 4, text: ' Très doux. ' }
    const photos = [await photo(), await photo()]
    expect(await createReview(payload, users.salma, { ...input, photos })).toBe('ok')
    expect(await createReview(payload, users.salma, { ...input, photos: [] })).toBe('duplicate')
    expect((await list()).total).toBe(0)

    const { docs } = await payload.find({ collection: 'reviews', depth: 1 })
    expect(docs).toHaveLength(1)
    expect(docs[0]).toMatchObject({
      authorName: 'Salma B.',
      status: 'pending',
      text: 'Très doux.',
      verifiedBuyer: false,
    })
    expect(docs[0].photos).toHaveLength(2)
    expect(docs[0].photos?.[0]).toMatchObject({ approved: false, mimeType: 'image/webp' })
    ids.review = docs[0].id
  })

  it('refuse bad ratings, texts and files, and leave no photo behind', async () => {
    const input = { photos: [] as File[], product: ids.simple, rating: 5, text: 'Bien' }
    const send = (data: object) => createReview(payload, users.yasmine, { ...input, ...data })
    expect(await send({ rating: 6 })).toBe('invalid')
    expect(await send({ text: '   ' })).toBe('invalid')
    expect(await send({ text: 'a'.repeat(2001) })).toBe('invalid')
    expect(await send({ photos: [new File(['x'], 'x.svg', { type: 'image/svg+xml' })] })).toBe(
      'invalid',
    )
    expect(await send({ photos: Array(5).fill(await photo()) })).toBe('invalid')

    const before = await payload.count({ collection: 'review-photos' })
    await expect(send({ photos: [await photo()], product: ids.hidden })).rejects.toThrow()
    expect((await payload.count({ collection: 'review-photos' })).totalDocs).toBe(before.totalDocs)
  })

  it('appear after approval, and can be searched, filtered, sorted and paged', async () => {
    await payload.update({
      id: ids.review,
      collection: 'reviews',
      data: { status: 'approved' },
    })
    for (const [index, rating] of [5, 5, 3, 1, 5, 4].entries()) {
      await payload.create({
        collection: 'reviews',
        data: {
          authorName: `Client ${index}`,
          product: ids.simple,
          rating,
          status: 'approved',
          text: `Avis numéro ${index}`,
        },
      })
    }

    const first = await list()
    expect(first).toMatchObject({ hasMore: true, total: 7 })
    const second = await list({}, 2)
    expect(second.hasMore).toBe(false)
    expect(new Set([...first.reviews, ...second.reviews].map(({ id }) => id)).size).toBe(7)

    expect((await list({ rating: 5 })).total).toBe(3)
    expect((await list({ query: 'DOUX' })).reviews.map(({ author }) => author)).toEqual([
      'Salma B.',
    ])
    const withPhotos = await list({ withPhotos: true })
    expect(withPhotos.total).toBe(1)
    expect(withPhotos.reviews[0].photos).toHaveLength(2)
    expect((await list({ sort: 'lowest' })).reviews[0].rating).toBe(1)
    expect((await list({ sort: 'highest' })).reviews[0].rating).toBe(5)
    expect((await countRatings(payload, ids.simple)).map(({ count }) => count)).toEqual([
      3, 2, 1, 0, 1,
    ])
  })

  it('count one vote per customer, which can be changed or removed', async () => {
    const vote = (name: string, value: 'down' | 'up') =>
      voteReview(payload, users[name], ids.review, value)
    expect(await vote('yasmine', 'up')).toEqual({ helpful: 1, notHelpful: 0, vote: 'up' })
    expect(await vote('admin', 'up')).toEqual({ helpful: 2, notHelpful: 0, vote: 'up' })
    const mine = (await list({}, 1, users.yasmine)).reviews[0]
    expect(mine).toMatchObject({ id: ids.review, vote: 'up' })
    expect((await list()).reviews[0].vote).toBeNull()
    expect(await vote('yasmine', 'down')).toEqual({ helpful: 1, notHelpful: 1, vote: 'down' })
    expect(await vote('yasmine', 'down')).toEqual({ helpful: 1, notHelpful: 0, vote: null })
  })

  it('show a verified buyer once the order is completed, even after the review', async () => {
    const isVerified = async () =>
      (await payload.findByID({ id: ids.review, collection: 'reviews' })).verifiedBuyer
    const order = await payload.create({
      collection: 'orders',
      data: {
        customer: users.salma.id,
        customerName: 'Salma Bennani',
        customerPhone: '0600000000',
        items: [{ product: ids.simple, quantity: 1 }],
        shippingAddress: { addressLine1: '1 rue du Test, Rabat' },
        status: 'processing',
      },
    })
    const setStatus = (status: 'cancelled' | 'completed') =>
      payload.update({ id: order.id, collection: 'orders', data: { status } })

    expect(await isVerified()).toBe(false)
    await setStatus('completed')
    expect(await isVerified()).toBe(true)
    await setStatus('cancelled')
    expect(await isVerified()).toBe(false)
    await setStatus('completed')
    await payload.delete({ id: order.id, collection: 'orders' })
    expect(await isVerified()).toBe(false)
  })

  it('clean what the browser sends', () => {
    expect(cleanReviewFilters({ query: 5, rating: '5', sort: 'DROP', withPhotos: 1 })).toEqual(
      emptyReviewFilters,
    )
    expect(cleanReviewFilters(null)).toEqual(emptyReviewFilters)
  })

  it('show readable dates', () => {
    const now = new Date('2026-12-17T09:00:00Z')
    expect(formatReviewDate('2026-12-17T01:00:00Z', now)).toMatch(/^Aujourd.hui$/)
    expect(formatReviewDate('2026-12-16T12:00:00Z', now)).toBe('Hier')
    expect(formatReviewDate('2026-12-14T12:00:00Z', now)).toBe('Il y a 3 jours')
    expect(formatReviewDate('2026-11-08T12:00:00Z', now)).toBe('8 novembre 2026')
  })
})
