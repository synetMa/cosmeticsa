import { describe, expect, it } from 'vitest'

import { parsePrice, priceToText } from '@/lib/price'
import { summarizeOffers } from '@/lib/productStats'
import { slugify } from '@/lib/slugify'

describe('prices typed in the admin', () => {
  it.each([
    ['150', 15000],
    ['150,50', 15050],
    ['150.5', 15050],
    ['1 250,00', 125000],
    ['1.250', 125000],
    ['1,250.75', 125075],
    ['99 DH', 9900],
    ['', null],
    ['abc', null],
    ['-5', null],
  ])('reads %s', (input, expected) => {
    expect(parsePrice(input)).toBe(expected)
  })

  it('shows a stored price with a comma', () => {
    expect(priceToText(15050)).toBe('150,50')
    expect(priceToText(null)).toBe('')
  })
})

describe('slugs', () => {
  it('keeps the letters under accents', () => {
    expect(slugify('Crème légère à l’œillet')).toBe('creme-legere-a-l-oeillet')
  })
})

describe('displayed price', () => {
  it('uses the cheapest size and the largest discount', () => {
    expect(
      summarizeOffers([
        { inventory: 0, priceInMAD: 10000 },
        { compareAtPriceInMAD: 20000, inventory: 3, priceInMAD: 15000 },
      ]),
    ).toEqual({
      discountPercent: 25,
      displayCompareAtPrice: null,
      displayPrice: 10000,
      inStock: true,
      onSale: true,
    })
  })

  it('handles a product without any price', () => {
    expect(summarizeOffers([])).toMatchObject({ displayPrice: null, inStock: false, onSale: false })
  })
})
