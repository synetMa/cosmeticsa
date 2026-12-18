// @vitest-environment node
import type { Payload } from 'payload'

import { getPayload, handleEndpoints } from 'payload'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

import type { User } from '@/payload-types'

import { getDeliveryFee } from '@/lib/delivery'
import { checkCustomerDetails } from '@/lib/orders/customerDetails'
import { findOrder, findOrders } from '@/lib/orders/findOrders'
import { sendOrderEmails } from '@/lib/orders/orderEmails'
import { placeOrder } from '@/lib/orders/placeOrder'
import { normalizePhone } from '@/lib/phone'
import { favoritesOf, mergeFavorites, parseFavorites, saveFavorites } from '@/lib/wishlist'
import config from '@/payload.config'

import { resetDatabase } from './resetDatabase'

let payload: Payload
const ids: Record<string, number> = {}
const users: Record<string, User> = {}
const tokens: Record<string, string> = {}
let phoneCount = 0

type Line = { product: number; quantity: number; variant?: number }
type Placed = Extract<Awaited<ReturnType<typeof placeOrder>>, { status: 'ok' }>

const api = async (method: string, path: string, body?: unknown, as?: string) => {
  const response = await handleEndpoints({
    config,
    request: new Request(`http://localhost:3000/api${path}`, {
      body: body ? JSON.stringify(body) : null,
      headers: {
        'Content-Type': 'application/json',
        ...(as ? { Authorization: `JWT ${tokens[as]}` } : {}),
      },
      method,
    }),
  })
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return { body: (await response.json()) as any, status: response.status }
}

/** A cart made through the public API, as the browser does. */
const cart = async (items: Line[], as?: string) => {
  const { body } = await api('POST', '/carts', { currency: 'MAD', items }, as)
  return { cartID: body.doc.id as number, secret: body.doc.secret as string | undefined }
}

const details = (data: object = {}) => ({
  name: 'Nadia Essai',
  address: '12 rue des Orangers, Rabat',
  phone: `06000000${String(10 + phoneCount++)}`,
  ...data,
})

const order = async (items: Line[], expectedTotal: number, as?: string) =>
  placeOrder(payload, as ? users[as] : null, {
    ...(await cart(items, as)),
    details: details(),
    expectedTotal,
  })

const stock = async (id: number, collection: 'products' | 'variants' = 'products') =>
  (await payload.findByID({ id, collection, depth: 0 })).inventory

beforeAll(async () => {
  payload = await getPayload({ config })
  await resetDatabase(payload)
}, 120_000)

afterAll(async () => {
  if (!payload) return
  await payload.delete({ collection: 'media', where: {} })
  await payload.destroy()
})

describe('accounts', () => {
  it('cannot be created by a visitor before the owner has made the admin account', async () => {
    const visitor = { name: 'V', email: 'visitor@example.com', password: 'only-for-this-test' }
    expect((await api('POST', '/users', visitor)).status).toBe(403)

    for (const name of ['admin', 'salma', 'yasmine']) {
      const email = `${name}@example.com`
      const password = 'only-for-this-test'
      users[name] = (await payload.create({
        collection: 'users',
        data: { name, email, password, roles: [name === 'admin' ? 'admin' : 'customer'] },
      })) as User
      tokens[name] = (
        await payload.login({ collection: 'users', data: { email, password } })
      ).token!
    }

    const created = await api('POST', '/users', { ...visitor, roles: ['admin'] })
    expect(created.status).toBe(201)
    const saved = await payload.findByID({ id: created.body.doc.id, collection: 'users' })
    expect(saved.roles).toEqual(['customer'])
    // Protecting the passwords of several accounts is slow on a busy computer.
  }, 30_000)
})

describe('customer details', () => {
  it('understand Moroccan phone numbers', () => {
    for (const phone of ['0612345678', '+212 6 12 34 56 78', '00212612345678', '06-12.34 56 78']) {
      expect(normalizePhone(phone)).toBe('0612345678')
    }
    for (const phone of ['', '12345', '061234567', '0912345678', '+33612345678', null]) {
      expect(normalizePhone(phone)).toBeNull()
    }
  })

  it('need a phone, a name and an address. The email is optional', () => {
    expect(checkCustomerDetails({}).invalid).toEqual(['phone', 'name', 'address'])
    expect(checkCustomerDetails(details()).invalid).toEqual([])
    expect(checkCustomerDetails(details({ email: 'nope' })).invalid).toEqual(['email'])
  })
})

describe('orders', () => {
  beforeAll(async () => {
    ids.image = (
      await payload.create({
        collection: 'media',
        data: { alt: 'Test' },
        file: {
          name: 'order-test.svg',
          data: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>'),
          mimetype: 'image/svg+xml',
          size: 62,
        },
      })
    ).id
    ids.brand = (await payload.create({ collection: 'brands', data: { title: 'M' } as never })).id
    ids.category = (
      await payload.create({ collection: 'categories', data: { title: 'C' } as never })
    ).id
    const product = async (title: string, data: object) =>
      (
        await payload.create({
          collection: 'products',
          data: {
            _status: 'published',
            brand: ids.brand,
            categories: [ids.category],
            gallery: [{ image: ids.image }],
            title,
            ...data,
          } as never,
        })
      ).id
    const type = await payload.create({
      collection: 'variantTypes',
      data: { name: 'contenance', label: 'Contenance' },
    })
    const option = await payload.create({
      collection: 'variantOptions',
      data: { label: '50 ml', value: '50-ml', variantType: type.id },
    })
    ids.simple = await product('Crème', { inventory: 10, priceInMAD: 10000, sku: 'CR-1' })
    ids.draft = await product('Brouillon', { _status: 'draft', inventory: 9, priceInMAD: 100 })
    ids.sized = await product('Lait', { enableVariants: true, variantTypes: [type.id] })
    ids.size = (
      await payload.create({
        collection: 'variants',
        data: {
          _status: 'published',
          inventory: 1,
          options: [option.id],
          priceInMAD: 5000,
          product: ids.sized,
        } as never,
      })
    ).id
    await payload.updateGlobal({
      slug: 'delivery',
      context: { disableRevalidate: true },
      data: { fee: 3500, freeFrom: 40000 },
    })
  })

  beforeEach(async () => {
    const context = { disableRevalidate: true }
    await payload.update({
      id: ids.simple,
      collection: 'products',
      context,
      data: { inventory: 10, priceInMAD: 10000 },
    })
    await payload.update({
      id: ids.size,
      collection: 'variants',
      context,
      data: { inventory: 1 },
    })
  })

  it('add the delivery fee until the free delivery amount', () => {
    const settings = { fee: 3500, freeFrom: 40000 }
    expect(getDeliveryFee(settings, 39999)).toBe(3500)
    expect(getDeliveryFee(settings, 40000)).toBe(0)
    expect(getDeliveryFee({ fee: 3500, freeFrom: null }, 999999)).toBe(3500)
  })

  it('work without an account, keep a copy of the product and take it out of stock', async () => {
    const { order: placed } = (await order(
      [
        { product: ids.simple, quantity: 2 },
        { product: ids.sized, quantity: 1, variant: ids.size },
      ],
      28500,
    )) as Placed

    expect(placed).toMatchObject({
      amount: 28500,
      customerName: 'Nadia Essai',
      deliveryFee: 3500,
      status: 'processing',
      subtotal: 25000,
    })
    expect(placed.items).toMatchObject([
      { quantity: 2, sku: 'CR-1', title: 'Crème', unitPrice: 10000 },
      { quantity: 1, size: '50 ml', title: 'Lait', unitPrice: 5000 },
    ])
    expect(await stock(ids.simple)).toBe(8)
    expect(await stock(ids.size, 'variants')).toBe(0)
    expect((await payload.findByID({ id: ids.sized, collection: 'products' })).inStock).toBe(false)

    // The version open in the admin has the new stock too.
    const draft = await payload.findByID({ id: ids.simple, collection: 'products', draft: true })
    expect(draft.inventory).toBe(8)
  })

  it('are free to deliver above the amount set in the admin', async () => {
    const result = (await order([{ product: ids.simple, quantity: 4 }], 40000)) as Placed
    expect(result.order.deliveryFee).toBe(0)
  })

  it('are refused when the total shown is not the real one', async () => {
    for (const total of [1, 13499, '13500', undefined]) {
      const result = await order([{ product: ids.simple, quantity: 1 }], total as number)
      expect(result.status).toBe('changed')
    }
    expect(await stock(ids.simple)).toBe(10)
  })

  it('are refused for hidden products, missing sizes and too many items', async () => {
    const carts: Line[][] = [
      [{ product: ids.sized, quantity: 1 }],
      [{ product: ids.simple, quantity: 1, variant: ids.size }],
      [{ product: ids.simple, quantity: 11 }],
      [
        { product: ids.simple, quantity: 6 },
        { product: ids.simple, quantity: 6 },
      ],
    ]
    for (const items of carts) {
      const { id } = await payload.create({
        collection: 'carts',
        data: { currency: 'MAD', customer: users.salma.id, items: items as never },
        overrideAccess: true,
      })
      const result = await placeOrder(payload, users.salma, {
        cartID: id,
        details: details(),
        expectedTotal: 0,
      })
      expect(result.status).toBe('unavailable')
      await payload.delete({ id, collection: 'carts' })
    }

    const { id } = await payload.create({
      collection: 'carts',
      data: {
        currency: 'MAD',
        customer: users.salma.id,
        items: [{ product: ids.draft, quantity: 1 }],
      },
    })
    const hidden = await placeOrder(payload, users.salma, {
      cartID: id,
      details: details(),
      expectedTotal: 3600,
    })
    expect(hidden.status).toBe('unavailable')
    await payload.delete({ id, collection: 'carts' })
  })

  it('never sell the last item twice', async () => {
    const items = [{ product: ids.sized, quantity: 1, variant: ids.size }]
    const results = await Promise.all([1, 2, 3, 4].map(() => order(items, 8500)))

    expect(results.map(({ status }) => status).sort()).toEqual([
      'ok',
      'unavailable',
      'unavailable',
      'unavailable',
    ])
    expect(await stock(ids.size, 'variants')).toBe(0)
  })

  it('do not block each other when placed at the same moment', async () => {
    const results = await Promise.all(
      Array.from({ length: 8 }, () => order([{ product: ids.simple, quantity: 1 }], 13500)),
    )
    expect(results.map(({ status }) => status)).toEqual(Array(8).fill('ok'))
    expect(await stock(ids.simple)).toBe(2)
  })

  it('are saved once when the customer clicks twice', async () => {
    const input = {
      ...(await cart([{ product: ids.simple, quantity: 1 }])),
      details: details(),
      expectedTotal: 13500,
    }
    const results = [
      ...(await Promise.all([placeOrder(payload, null, input), placeOrder(payload, null, input)])),
      await placeOrder(payload, null, input),
    ] as Placed[]

    expect(results.map(({ status }) => status)).toEqual(['ok', 'ok', 'ok'])
    expect(new Set(results.map((result) => result.order.id)).size).toBe(1)
    expect(results.filter(({ isNew }) => isNew)).toHaveLength(1)
    expect(await stock(ids.simple)).toBe(9)
  })

  it('cannot use a cart that belongs to someone else', async () => {
    const items = [{ product: ids.simple, quantity: 1 }]
    const guest = await cart(items)
    const salma = await cart(items, 'salma')
    const input = { details: details(), expectedTotal: 13500 }

    const attempts = [
      placeOrder(payload, null, { ...input, cartID: guest.cartID }),
      placeOrder(payload, null, { ...input, cartID: guest.cartID, secret: 'wrong' }),
      placeOrder(payload, users.yasmine, { ...input, cartID: guest.cartID }),
      placeOrder(payload, users.yasmine, { ...input, cartID: salma.cartID }),
      placeOrder(payload, null, { ...input, cartID: salma.cartID, secret: 'x' }),
    ]
    for (const attempt of attempts) expect((await attempt).status).toBe('empty')
    expect(await stock(ids.simple)).toBe(10)
  })

  it('give their items back when cancelled, and take them again when reopened', async () => {
    const { order: placed } = (await order([{ product: ids.simple, quantity: 3 }], 33500)) as Placed
    const update = (data: object) =>
      payload.update({ id: placed.id, collection: 'orders', data, depth: 0 })

    await update({ status: 'shipped' })
    expect(await stock(ids.simple)).toBe(7)
    await update({ status: 'cancelled' })
    await update({ status: 'refunded' })
    expect(await stock(ids.simple)).toBe(10)

    await payload.update({ id: ids.simple, collection: 'products', data: { inventory: 2 } })
    await expect(update({ status: 'processing' })).rejects.toThrow('Stock insuffisant')
    expect(await stock(ids.simple)).toBe(2)
    expect((await payload.findByID({ id: placed.id, collection: 'orders' })).status).toBe(
      'refunded',
    )
  })

  it('keep the agreed price when the catalog changes, and follow edits by the store', async () => {
    const { order: placed } = (await order([{ product: ids.simple, quantity: 1 }], 13500)) as Placed
    await payload.update({
      id: ids.simple,
      collection: 'products',
      data: { priceInMAD: 99900, title: 'Crème' },
    })

    const item = placed.items![0]
    const edited = await payload.update({
      id: placed.id,
      collection: 'orders',
      data: { amount: 1, deliveryFee: 0, items: [{ ...item, quantity: 2, unitPrice: 1 }] },
      depth: 0,
    })
    expect(edited).toMatchObject({ amount: 20000, subtotal: 20000 })
    expect(await stock(ids.simple)).toBe(8)
  })

  it('stop after five in an hour with the same phone', async () => {
    const statuses: string[] = []
    const customer = details()
    for (let index = 0; index < 6; index++) {
      const result = await placeOrder(payload, null, {
        ...(await cart([{ product: ids.simple, quantity: 1 }])),
        details: customer,
        expectedTotal: 13500,
      })
      statuses.push(result.status)
    }
    expect(statuses).toEqual(['ok', 'ok', 'ok', 'ok', 'ok', 'tooMany'])
  })

  it('are visible only to their customer or with their private link', async () => {
    const items = [{ product: ids.simple, quantity: 1 }]
    const { order: salmas } = (await order(items, 13500, 'salma')) as Placed
    const { order: guests } = (await order(items, 13500)) as Placed
    const find = (id: number, user: null | User, token?: string) =>
      findOrder(payload, { id: String(id), token, user })

    expect((await find(salmas.id, users.salma))?.id).toBe(salmas.id)
    expect((await find(guests.id, null, guests.accessToken!))?.id).toBe(guests.id)
    expect(await find(salmas.id, users.yasmine)).toBeNull()
    expect(await find(salmas.id, null)).toBeNull()
    expect(await find(guests.id, null, salmas.accessToken!)).toBeNull()
    expect(await find(guests.id, users.yasmine)).toBeNull()
    expect((await findOrders(payload, users.salma)).map(({ id }) => id)).toEqual([salmas.id])
    expect(await findOrders(payload, users.yasmine)).toEqual([])

    const { body } = await api('GET', `/orders/${salmas.id}`, undefined, 'salma')
    expect(body.accessToken).toBeUndefined()
    expect((await api('POST', '/orders', { items }, 'salma')).status).toBe(403)
  })
})

describe('order emails', () => {
  it('go to the customer and the store, without running code typed by the customer', async () => {
    const result = (await placeOrder(payload, null, {
      ...(await cart([{ product: ids.simple, quantity: 1 }])),
      details: details({ name: '<script>x</script>', email: 'nadia@example.com' }),
      expectedTotal: 13500,
    })) as Placed
    await payload.updateGlobal({
      slug: 'delivery',
      context: { disableRevalidate: true },
      data: { notificationEmail: 'store@example.com' },
    })
    const send = vi.spyOn(payload, 'sendEmail').mockResolvedValue(undefined)

    await sendOrderEmails(payload, result.order)
    expect(send).not.toHaveBeenCalled()

    vi.stubEnv('SMTP_HOST', 'mail.example.com')
    await sendOrderEmails(payload, result.order)
    vi.unstubAllEnvs()
    const emails = send.mock.calls.map(([email]) => email)
    send.mockRestore()

    expect(emails.map(({ to }) => to)).toEqual(['nadia@example.com', 'store@example.com'])
    expect(emails[0].html).toContain(`/orders/${result.order.id}?token=${result.order.accessToken}`)
    expect(emails[1].html).toContain(`/admin/collections/orders/${result.order.id}`)
    expect(emails[1].html).not.toContain(result.order.accessToken)
    for (const { html } of emails) expect(html).not.toContain('<script>')
  })
})

describe('carts', () => {
  it('cannot be created in the name of another customer', async () => {
    const data = { currency: 'MAD', customer: users.salma.id, items: [] }
    const guest = await api('POST', '/carts', data)
    const yasmine = await api('POST', '/carts', data, 'yasmine')
    const owner = async (id: number) =>
      (await payload.findByID({ id, collection: 'carts', depth: 0 })).customer ?? null

    expect(await owner(guest.body.doc.id)).toBeNull()
    expect(await owner(yasmine.body.doc.id)).toBe(users.yasmine.id)
    expect((await api('GET', `/carts/${guest.body.doc.id}`)).status).not.toBe(200)
  })
})

describe('wishlist', () => {
  it('ignores anything that is not a product number', () => {
    expect(parseFavorites('5.3.5.-1.abc.1e999..7')).toEqual([5, 3, 7])
    expect(parseFavorites(undefined)).toEqual([])
    expect(mergeFavorites([3, 1], [1, 2])).toEqual([3, 1, 2])
  })

  it('keeps only visible products, and belongs to one customer', async () => {
    const saved = await saveFavorites(payload, users.salma, [ids.sized, ids.draft, ids.simple])
    expect(saved).toEqual([ids.sized, ids.simple])

    const salma = await payload.findByID({ id: users.salma.id, collection: 'users', depth: 0 })
    expect(favoritesOf(salma)).toEqual([ids.sized, ids.simple])
    const other = await api('GET', `/users/${users.salma.id}`, undefined, 'yasmine')
    expect(other.status).not.toBe(200)
    const change = await api(
      'PATCH',
      `/users/${users.salma.id}`,
      { wishlist: [ids.simple] },
      'yasmine',
    )
    expect(change.status).not.toBe(200)
  })
})
