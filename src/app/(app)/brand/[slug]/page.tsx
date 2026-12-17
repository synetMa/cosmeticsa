import type { Metadata } from 'next'

import Image from 'next/image'
import { notFound } from 'next/navigation'
import React from 'react'

import type { SearchParams } from '@/lib/listing/filters'

import { Listing } from '@/components/Listing'
import { findBySlug } from '@/lib/listing/findBySlug'
import { getListingMetadata } from '@/lib/listing/metadata'
import { getDocumentPath } from '@/lib/paths'

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<SearchParams> }

export default async function BrandPage({ params, searchParams }: Props) {
  const brand = await findBySlug('brands', (await params).slug)
  if (!brand) notFound()

  const logo = brand.logo && typeof brand.logo === 'object' ? brand.logo : null

  return (
    <Listing
      media={
        logo?.url && logo.width && logo.height ? (
          <Image
            alt=""
            className="mb-5 h-14 w-auto max-w-48 object-contain object-left lg:h-20 rtl:object-right"
            height={logo.height}
            src={logo.url}
            unoptimized={logo.mimeType === 'image/svg+xml'}
            width={logo.width}
          />
        ) : null
      }
      path={getDocumentPath('brands', brand.slug)}
      scope={{ brand: brand.id }}
      searchParams={await searchParams}
      text={brand.description}
      title={brand.title}
    />
  )
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const brand = await findBySlug('brands', (await params).slug)
  if (!brand) notFound()

  return getListingMetadata({
    description: brand.meta?.description || brand.description,
    image: brand.meta?.image || brand.logo,
    metaTitle: brand.meta?.title,
    path: getDocumentPath('brands', brand.slug),
    searchParams: await searchParams,
    title: brand.title,
  })
}
