import type { Payload, Where } from 'payload'

import Link from 'next/link'
import React from 'react'

import type { HomeProducts } from '@/payload-types'

import { HomeToolbar } from '@/components/Home/HomeToolbar'
import { ProductCard } from '@/components/ProductCard'
import { productCardSelect } from '@/components/ProductCard/select'
import { Scroller } from '@/components/Scroller'
import { SectionHeading } from '@/components/SectionHeading'
import { Button } from '@/components/ui/button'
import { t } from '@/i18n'

type Props = { payload: Payload; section: HomeProducts }

const filters: Record<HomeProducts['source'], Where> = {
  featured: { featured: { equals: true } },
  newest: {},
  sale: { onSale: { equals: true } },
}

export const Products: React.FC<Props> = async ({
  payload,
  section: { layout, source, text, title },
}) => {
  const { docs: products } = await payload.find({
    collection: 'products',
    depth: 1,
    limit: 8,
    overrideAccess: false,
    pagination: false,
    select: productCardSelect,
    sort: ['-createdAt', '-id'],
    where: filters[source],
  })
  if (!products.length) return null

  const seeAll = (
    <div className="mt-8 flex justify-center lg:mt-14">
      <Button asChild className="px-10" variant="outline">
        <Link href={source === 'sale' ? '/offers' : '/shop'}>
          {source === 'sale' ? t.home.seeOffers : t.home.seeAll}
        </Link>
      </Button>
    </div>
  )

  if (layout === 'grid') {
    return (
      <section className="container pt-6 pb-12 lg:pt-10 lg:pb-20">
        <HomeToolbar />
        <div className="mt-6 lg:mt-10">
          <SectionHeading text={text} title={title} />
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-14">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
        {seeAll}
      </section>
    )
  }

  return (
    <section className="container py-12 lg:py-20">
      <Scroller heading={<SectionHeading className="mb-0 lg:mb-0" text={text} title={title} />}>
        {products.map((product) => (
          <li
            className="w-[60%] max-w-72 shrink-0 snap-start lg:w-[calc((100%-4.5rem)/4)] lg:max-w-none"
            key={product.id}
          >
            <ProductCard product={product} sizes="(min-width: 64rem) 25vw, 60vw" />
          </li>
        ))}
      </Scroller>
      {source === 'sale' ? seeAll : null}
    </section>
  )
}
