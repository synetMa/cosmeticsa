// @vitest-environment node
import type { Payload } from 'payload'

import { getPayload, handleEndpoints } from 'payload'
import sharp from 'sharp'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import config from '@/payload.config'

import { migrations } from '../../src/migrations'

type Json = Record<string, any>

let payload: Payload
const tokens: Record<string, string> = {}
const ids: Record<string, number> = {}

/** Sends a real HTTP request through Payload's API, as a visitor or a signed-in user. */
const api = async (method: string, path: string, options: { as?: string; body?: unknown } = {}) => {
  const isForm = options.body instanceof FormData
  const response = await handleEndpoints({
    config,
    request: new Request(`http://localhost:3000/api${path}`, {
      body: isForm
        ? (options.body as FormData)
        : options.body
          ? JSON.stringify(options.body)
          : null,
      headers: {
        ...(options.as ? { Authorization: `JWT ${tokens[options.as]}` } : {}),
        ...(options.body && !isForm ? { 'Content-Type': 'application/json' } : {}),
      },
      method,
    }),
  })
  const type = response.headers.get('content-type') ?? ''
  return {
    body: (type.includes('json') ? await response.json() : {}) as Json,
    status: response.status,
  }
}

const text = (value: string) => ({
  root: {
    type: 'root',
    children: [
      {
        type: 'paragraph',
        children: [
          {
            type: 'text',
            detail: 0,
            format: 0,
            mode: 'normal',
            style: '',
            text: value,
            version: 1,
          },
        ],
        direction: 'ltr',
        format: '',
        indent: 0,
        textFormat: 0,
        version: 1,
      },
    ],
    direction: 'ltr',
    format: '',
    indent: 0,
    version: 1,
  },
})

const product = (data: Json) =>
  payload.create({
    collection: 'products',
    data: {
      _status: 'published',
      brand: ids.brand,
      categories: [ids.category],
      description: text('Détail'),
      gallery: [{ image: ids.image }],
      inventory: 5,
      priceInMAD: 10000,
      ...data,
    } as never,
  })

beforeAll(async () => {
  payload = await getPayload({ config })

  const db = payload.db as unknown as {
    dropDatabase: (args: { adapter: unknown }) => Promise<void>
    migrate: (args: { migrations: unknown }) => Promise<void>
    poolOptions: { connectionString: string }
  }
  if (!db.poolOptions.connectionString.endsWith('_test')) throw new Error('Not the test database')
  await db.dropDatabase({ adapter: payload.db })
  await db.migrate({ migrations })

  for (const [name, roles] of [
    ['admin', ['admin']],
    ['salma', ['customer']],
    ['yasmine', ['customer']],
  ] as const) {
    const password = crypto.randomUUID()
    const user = await payload.create({
      collection: 'users',
      data: {
        name: `${name[0].toUpperCase()}${name.slice(1)} Test`,
        email: `${name}@example.com`,
        password,
        roles: [...roles],
      },
    })
    ids[name] = user.id
    const login = await payload.login({
      collection: 'users',
      data: { email: user.email, password },
    })
    tokens[name] = login.token!
  }

  const data = await sharp({
    create: { background: '#fff', channels: 3, height: 10, width: 10 },
  })
    .png()
    .toBuffer()
  ids.image = (
    await payload.create({
      collection: 'media',
      data: { alt: 'Test' },
      file: { name: 'int-test.png', data, mimetype: 'image/png', size: data.length },
    })
  ).id
  ids.brand = (
    await payload.create({ collection: 'brands', data: { title: 'Marque' } as never })
  ).id
  ids.category = (
    await payload.create({ collection: 'categories', data: { title: 'Crèmes' } as never })
  ).id

  ids.published = (await product({ title: 'Publié' })).id
  ids.draft = (await product({ _status: 'draft', title: 'Brouillon' })).id
  ids.trashed = (await product({ deletedAt: new Date().toISOString(), title: 'Corbeille' })).id
}, 120_000)

afterAll(async () => {
  if (!payload) return
  await payload.delete({ collection: 'media', where: {} })
  await payload.destroy()
})

describe('catalog', () => {
  it.each([undefined, 'salma'])('hides drafts and trash from %s', async (as) => {
    for (const path of ['/products', '/products?draft=true', '/products?trash=true']) {
      const { body } = await api('GET', path, { as })
      expect(body.docs.map((doc: Json) => doc.id)).toEqual([ids.published])
    }
    expect((await api('GET', `/products/${ids.draft}?draft=true`, { as })).status).toBe(404)
  })

  it.each([undefined, 'salma'])('keeps old versions away from %s', async (as) => {
    for (const collection of ['products', 'variants', 'pages', 'posts']) {
      expect((await api('GET', `/${collection}/versions`, { as })).status).toBe(403)
    }
  })

  it.each([undefined, 'salma'])('cannot be edited by %s', async (as) => {
    for (const collection of [
      'products',
      'brands',
      'categories',
      'concerns',
      'skin-types',
      'faqs',
    ]) {
      expect((await api('POST', `/${collection}`, { as, body: { title: 'x' } })).status).toBe(403)
    }
    const update = await api('PATCH', `/products/${ids.published}`, { as, body: { priceInMAD: 1 } })
    expect(update.status).toBe(403)
    expect((await api('DELETE', `/brands/${ids.brand}`, { as })).status).toBe(403)
    expect((await api('POST', '/globals/header', { as, body: { navItems: [] } })).status).toBe(403)
  })

  it('can be edited by an admin, with slugs made from French names', async () => {
    const { body, status } = await api('POST', '/concerns', {
      as: 'admin',
      body: { title: 'Peau déshydratée' },
    })
    expect(status).toBe(201)
    expect(body.doc.slug).toBe('peau-deshydratee')
  })

  it('ignores calculated values sent by anyone', async () => {
    const { body } = await api('PATCH', `/products/${ids.published}`, {
      as: 'admin',
      body: { averageRating: 5, compareAtPriceInMAD: 12500, discountPercent: 90, reviewCount: 999 },
    })
    expect(body.doc).toMatchObject({
      averageRating: null,
      discountPercent: 20,
      displayPrice: 10000,
      inStock: true,
      onSale: true,
      reviewCount: 0,
    })
  })

  it('refuses an old price below the current one, and publishing without a price', async () => {
    const low = await api('PATCH', `/products/${ids.published}`, {
      as: 'admin',
      body: { compareAtPriceInMAD: 5000 },
    })
    expect(low.status).toBe(400)
    await expect(product({ priceInMAD: null, title: 'Sans prix' })).rejects.toThrow()
  })

  it('refuses a category inside itself', async () => {
    const child = await payload.create({
      collection: 'categories',
      data: { parent: ids.category, title: 'Crèmes de nuit' } as never,
    })
    const { status } = await api('PATCH', `/categories/${ids.category}`, {
      as: 'admin',
      body: { parent: child.id },
    })
    expect(status).toBe(400)
  })

  it('refuses to delete a brand that products use', async () => {
    expect((await api('DELETE', `/brands/${ids.brand}`, { as: 'admin' })).status).toBe(409)
  })
})

describe('sizes', () => {
  it('drive the product price and stock, and stay hidden while the product is a draft', async () => {
    const type = await payload.create({
      collection: 'variantTypes',
      data: { name: 'contenance', label: 'Contenance' },
    })
    const options = []
    for (const size of ['50 ml', '100 ml']) {
      options.push(
        await payload.create({
          collection: 'variantOptions',
          data: { label: size, value: size.replace(' ', ''), variantType: type.id },
        }),
      )
    }
    const sized = await product({
      _status: 'draft',
      enableVariants: true,
      priceInMAD: null,
      title: 'Avec formats',
      variantTypes: [type.id],
    })
    const sizes = []
    for (const [index, data] of [
      { compareAtPriceInMAD: 10000, inventory: 0, priceInMAD: 8000, sku: 'T-50' },
      { inventory: 4, priceInMAD: 14000, sku: 'T-100' },
    ].entries()) {
      sizes.push(
        await payload.create({
          collection: 'variants',
          data: {
            ...data,
            _status: 'published',
            options: [options[index].id],
            product: sized.id,
          } as never,
        }),
      )
    }

    expect((await api('GET', '/variants')).body.docs).toEqual([])
    expect((await api('GET', '/variants', { as: 'salma' })).body.docs).toEqual([])

    await payload.update({ id: sized.id, collection: 'products', data: { _status: 'published' } })
    const visible = await api('GET', `/products/${sized.id}`)
    expect(visible.body).toMatchObject({
      discountPercent: 20,
      displayCompareAtPrice: 10000,
      displayPrice: 8000,
      inStock: true,
    })
    expect(visible.body.variants.docs).toHaveLength(2)

    await payload.update({
      id: sizes[1].id,
      collection: 'variants',
      data: { inventory: 0, priceInMAD: 7000 },
    })
    expect((await api('GET', `/products/${sized.id}`)).body).toMatchObject({
      displayPrice: 7000,
      inStock: false,
    })

    await expect(
      payload.create({
        collection: 'variants',
        data: {
          options: [options[0].id],
          priceInMAD: 1,
          product: ids.published,
          sku: 'T-50',
        } as never,
      }),
    ).rejects.toThrow()

    await payload.delete({ id: sized.id, collection: 'products' })
    const left = await payload.count({
      collection: 'variants',
      where: { id: { in: sizes.map((s) => s.id) } },
    })
    expect(left.totalDocs).toBe(0)
  })
})

describe('customers', () => {
  const order = (customer: number, status: string) =>
    payload.create({
      collection: 'orders',
      data: {
        amount: 10000,
        currency: 'MAD',
        customer,
        customerPhone: '0600000000',
        items: [{ product: ids.published, quantity: 1 }],
        status,
      } as never,
    })

  it('see only their own orders', async () => {
    ids.order = (await order(ids.salma, 'processing')).id
    const other = await order(ids.yasmine, 'processing')

    const { body } = await api('GET', '/orders', { as: 'salma' })
    expect(body.docs.map((doc: Json) => doc.id)).toEqual([ids.order])
    expect((await api('GET', `/orders/${other.id}`, { as: 'salma' })).status).toBe(404)
    expect((await api('GET', '/orders')).status).toBe(403)
    const change = await api('PATCH', `/orders/${ids.order}`, {
      as: 'salma',
      body: { status: 'completed' },
    })
    expect(change.status).toBe(403)
  })

  it('see only their own addresses, saved under their own name', async () => {
    const { body, status } = await api('POST', '/addresses', {
      as: 'yasmine',
      body: { city: 'Rabat', country: 'MA', customer: ids.salma, phone: '0600000000' },
    })
    expect(status).toBe(201)
    expect((await api('GET', '/addresses', { as: 'salma' })).body.docs).toEqual([])
    expect((await api('GET', `/addresses/${body.doc.id}`, { as: 'yasmine' })).status).toBe(200)
    expect((await api('GET', '/addresses')).status).toBe(403)
  })

  it('manage only their own wishlist and cannot become admin', async () => {
    const own = await api('PATCH', `/users/${ids.salma}`, {
      as: 'salma',
      body: { roles: ['admin'], wishlist: [ids.published] },
    })
    expect(own.status).toBe(200)
    const saved = await payload.findByID({ id: ids.salma, collection: 'users', depth: 0 })
    expect(saved.wishlist).toEqual([ids.published])
    expect(saved.roles).toEqual(['customer'])

    const other = await api('PATCH', `/users/${ids.salma}`, {
      as: 'yasmine',
      body: { wishlist: [] },
    })
    expect([403, 404]).toContain(other.status)
    expect((await api('GET', '/users', { as: 'yasmine' })).body.docs).toHaveLength(1)
    expect((await api('GET', '/users')).status).toBe(403)
  })
})

describe('reviews', () => {
  const review = (as: string | undefined, body: Json = {}) =>
    api('POST', '/reviews', {
      as,
      body: { product: ids.published, rating: 4, text: 'Bien.', ...body },
    })

  it('need an account and a visible product', async () => {
    expect((await review(undefined)).status).toBe(403)
    expect((await review('salma', { product: ids.draft })).status).toBe(400)
    expect((await review('salma', { rating: 4.5 })).status).toBe(400)
  })

  it('wait for approval, and customers cannot choose their status or badge', async () => {
    const { body, status } = await review('salma', {
      authorName: 'Quelqu’un',
      customer: ids.yasmine,
      helpfulCount: 50,
      status: 'approved',
      verifiedBuyer: true,
    })
    expect(status).toBe(201)
    ids.review = body.doc.id
    const saved = await payload.findByID({ id: ids.review, collection: 'reviews', depth: 0 })
    expect(saved).toMatchObject({
      authorName: 'Salma T.',
      customer: ids.salma,
      helpfulCount: 0,
      status: 'pending',
      verifiedBuyer: false,
    })

    expect((await api('GET', '/reviews')).body.docs).toEqual([])
    expect((await api('GET', '/reviews', { as: 'yasmine' })).body.docs).toEqual([])
    expect((await api('GET', '/reviews', { as: 'salma' })).body.docs).toHaveLength(1)
    expect((await review('salma')).status).toBe(400)
    const self = await api('PATCH', `/reviews/${ids.review}`, {
      as: 'salma',
      body: { status: 'approved' },
    })
    expect(self.status).toBe(403)
  })

  it('update the rating once approved, without publishing a product draft', async () => {
    await payload.update({
      id: ids.published,
      collection: 'products',
      data: { title: 'Titre pas encore publié' },
      draft: true,
    })
    await payload.update({ id: ids.order, collection: 'orders', data: { status: 'completed' } })

    const approval = await api('PATCH', `/reviews/${ids.review}`, {
      as: 'admin',
      body: { status: 'approved' },
    })
    expect(approval.status).toBe(200)
    expect(approval.body.doc.verifiedBuyer).toBe(true)

    const { body } = await api('GET', `/products/${ids.published}?depth=0`)
    expect(body).toMatchObject({ averageRating: 4, reviewCount: 1, title: 'Publié' })
    expect(body.gallery).toHaveLength(1)
    expect(body.categories).toEqual([ids.category])
    expect(body.description.root.children).toHaveLength(1)

    const draft = await payload.findByID({
      id: ids.published,
      collection: 'products',
      depth: 0,
      draft: true,
    })
    expect(draft).toMatchObject({ averageRating: 4, title: 'Titre pas encore publié' })
    expect(draft.gallery).toHaveLength(1)

    const visitor = (await api('GET', '/reviews')).body.docs[0]
    expect(visitor.authorName).toBe('Salma T.')
    expect(visitor.customer).toBeUndefined()
  })

  it('count one helpful vote per customer', async () => {
    const vote = { customer: ids.salma, review: ids.review, value: 'up' }
    expect((await api('POST', '/review-votes', { body: vote })).status).toBe(403)

    const first = await api('POST', '/review-votes', { as: 'yasmine', body: vote })
    expect(first.status).toBe(201)
    expect((await api('POST', '/review-votes', { as: 'yasmine', body: vote })).status).toBe(400)
    expect((await api('GET', '/review-votes', { as: 'salma' })).body.docs).toEqual([])
    expect((await api('GET', `/reviews/${ids.review}`)).body).toMatchObject({ helpfulCount: 1 })

    await api('PATCH', `/review-votes/${first.body.doc.id}`, {
      as: 'yasmine',
      body: { value: 'down' },
    })
    expect((await api('GET', `/reviews/${ids.review}`)).body).toMatchObject({
      helpfulCount: 0,
      notHelpfulCount: 1,
    })
  })

  it('keep photos private until approval', async () => {
    const data = await sharp({ create: { background: '#ccc', channels: 3, height: 20, width: 20 } })
      .jpeg()
      .toBuffer()
    const form = new FormData()
    form.append('file', new Blob([new Uint8Array(data)], { type: 'image/jpeg' }), 'avis.jpg')
    form.append('_payload', JSON.stringify({ approved: true }))
    const upload = await api('POST', '/review-photos', { as: 'yasmine', body: form })
    expect(upload.status).toBe(201)
    const photo = upload.body.doc
    const file = new URL(photo.url, 'http://localhost').pathname.replace('/api', '')
    expect(file).toMatch(/\.webp$/)

    expect((await api('GET', file)).status).toBe(403)
    expect((await api('GET', file, { as: 'salma' })).status).toBe(403)
    expect((await review('yasmine', { photos: [photo.id] })).status).toBe(201)

    const mine = await payload.find({
      collection: 'reviews',
      where: { customer: { equals: ids.yasmine } },
    })
    await payload.update({
      id: mine.docs[0].id,
      collection: 'reviews',
      data: { status: 'approved' },
    })
    expect((await api('GET', file)).status).toBe(200)

    await payload.update({
      id: mine.docs[0].id,
      collection: 'reviews',
      data: { status: 'rejected' },
    })
    expect((await api('GET', file)).status).toBe(403)
  })

  it('cannot use somebody else’s photo', async () => {
    const photos = await payload.find({ collection: 'review-photos' })
    const other = await product({ title: 'Autre' })
    const { status } = await review('salma', { photos: [photos.docs[0].id], product: other.id })
    expect(status).toBe(403)
  })

  it('disappear with their votes, photos and product', async () => {
    const { status } = await api('DELETE', `/products/${ids.published}`, { as: 'admin' })
    expect(status).toBe(200)
    for (const collection of ['reviews', 'review-votes', 'review-photos'] as const) {
      expect((await payload.count({ collection })).totalDocs).toBe(0)
    }
  })
})
