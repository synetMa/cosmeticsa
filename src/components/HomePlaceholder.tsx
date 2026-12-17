import configPromise from '@payload-config'
import { connection } from 'next/server'
import { getPayload } from 'payload'
import React from 'react'

import { ProductCard, productCardSelect } from '@/components/ProductCard'

/** Shows the product cards in their four-column grid until Phase 4 builds the home page. */
export const HomePlaceholder: React.FC = async () => {
  await connection()
  const payload = await getPayload({ config: configPromise })
  const { docs } = await payload.find({
    collection: 'products',
    depth: 1,
    limit: 12,
    overrideAccess: false,
    select: productCardSelect,
    sort: 'id',
  })

  return (
    <div className="container py-8 lg:py-16">
      <h1 className="mb-6 text-[1.75rem] text-primary lg:mb-10 lg:text-5xl">Nos produits</h1>
      <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-14">
        {docs.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  )
}
