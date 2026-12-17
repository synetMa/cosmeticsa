import type { Metadata } from 'next'

import configPromise from '@payload-config'
import { connection } from 'next/server'
import { getPayload } from 'payload'
import React from 'react'

import { Hero } from '@/components/Home/Hero'
import { Sections } from '@/components/Home/Sections'
import { SocialGallery } from '@/components/Home/SocialGallery'
import { Newsletter } from '@/components/Newsletter'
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

  return (
    <>
      <Hero fallbackTitle={store.name} home={home} />
      <Sections payload={payload} sections={home.sections} />
      <Newsletter />
      <SocialGallery />
    </>
  )
}

export async function generateMetadata(): Promise<Metadata> {
  const [store, { slides }] = await Promise.all([getStore(), getCachedGlobal('home', 1)()])
  const slide = slides?.[0]
  const image = slide && typeof slide.image === 'object' ? slide.image.url : null
  const description = slide?.text || undefined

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
