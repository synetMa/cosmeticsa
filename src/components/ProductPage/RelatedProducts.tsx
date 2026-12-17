import type { Payload } from 'payload'

import React from 'react'

import type { Product } from '@/payload-types'

import { ProductCard } from '@/components/ProductCard'
import { t } from '@/i18n'
import { getRelatedProducts } from '@/lib/product/getRelatedProducts'

import { Scroller } from './Scroller'

type Props = { payload: Payload; product: Product }

export const RelatedProducts: React.FC<Props> = async ({ payload, product }) => {
  const products = await getRelatedProducts(payload, product)
  if (!products.length) return null

  return (
    <section className="container py-14 lg:py-24">
      <Scroller
        heading={
          <h2 className="max-w-[9em] text-[1.75rem] leading-tight text-primary lg:max-w-none lg:text-5xl">
            {t.product.related}
          </h2>
        }
        next={t.product.relatedNext}
        previous={t.product.relatedPrevious}
      >
        {products.map((item) => (
          <li
            className="w-[60%] max-w-72 shrink-0 snap-start lg:w-[calc((100%-4.5rem)/4)] lg:max-w-none"
            key={item.id}
          >
            <ProductCard product={item} sizes="(min-width: 64rem) 25vw, 60vw" />
          </li>
        ))}
      </Scroller>
    </section>
  )
}
