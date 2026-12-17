import type { Metadata } from 'next'

import configPromise from '@payload-config'
import Link from 'next/link'
import { connection } from 'next/server'
import { getPayload } from 'payload'
import React from 'react'

import { Hero } from '@/components/Home/Hero'
import { HomeToolbar } from '@/components/Home/HomeToolbar'
import { SocialGallery } from '@/components/Home/SocialGallery'
import { Newsletter } from '@/components/Newsletter'
import { ProductCard } from '@/components/ProductCard'
import { productCardSelect } from '@/components/ProductCard/select'
import { SectionHeading } from '@/components/SectionHeading'
import { Button } from '@/components/ui/button'
import { t } from '@/i18n'
import { getStore } from '@/lib/navigation'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { getServerSideURL } from '@/utilities/getURL'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'

export default async function HomePage() {
  // Read products on every visit, so prices and stock are never out of date.
  await connection()
  const [payload, store, home] = await Promise.all([
    getPayload({ config: configPromise }),
    getStore(),
    getCachedGlobal('home', 1)(),
  ])
  const { docs: products } = await payload.find({
    collection: 'products',
    depth: 1,
    limit: 8,
    overrideAccess: false,
    pagination: false,
    select: productCardSelect,
    sort: ['-createdAt', '-id'],
    where: { featured: { equals: true } },
  })

  return (
    <>
      <Hero fallbackTitle={store.name} hero={home.hero} />

      <section className="container pt-6 pb-16 lg:pt-16 lg:pb-28">
        <HomeToolbar />
        {products.length ? (
          <div className="mt-6 lg:mt-10">
            <SectionHeading
              text={home.bestSellers?.text}
              title={home.bestSellers?.title || t.home.bestSellers}
            />
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-14">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        ) : null}
        <div className="mt-10 flex justify-center lg:mt-16">
          <Button asChild className="px-10" variant="outline">
            <Link href="/shop">{t.home.seeAll}</Link>
          </Button>
        </div>
      </section>

      <Newsletter />
      <SocialGallery />
    </>
  )
}

export async function generateMetadata(): Promise<Metadata> {
  const [store, { hero }] = await Promise.all([getStore(), getCachedGlobal('home', 1)()])
  const image = hero?.image && typeof hero.image === 'object' ? hero.image.url : null
  const description = hero?.text || undefined

  return {
    alternates: { canonical: getServerSideURL() },
    description,
    openGraph: await mergeOpenGraph({
      description,
      images: image ? [{ url: `${getServerSideURL()}${image}` }] : undefined,
      title: store.name,
      url: getServerSideURL(),
    }),
    title: store.name,
  }
}
