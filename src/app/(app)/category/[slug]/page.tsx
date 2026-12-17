import type { Metadata } from 'next'

import { notFound } from 'next/navigation'
import React from 'react'

import type { SearchParams } from '@/lib/listing/filters'

import { Listing } from '@/components/Listing'
import { findBySlug } from '@/lib/listing/findBySlug'
import { getListingMetadata } from '@/lib/listing/metadata'
import { getDocumentPath } from '@/lib/paths'

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<SearchParams> }

export default async function CategoryPage({ params, searchParams }: Props) {
  const category = await findBySlug('categories', (await params).slug)
  if (!category) notFound()

  return (
    <Listing
      path={getDocumentPath('categories', category.slug)}
      scope={{ category: category.id }}
      searchParams={await searchParams}
      text={category.description}
      title={category.title}
    />
  )
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const category = await findBySlug('categories', (await params).slug)
  if (!category) notFound()

  return getListingMetadata({
    description: category.meta?.description || category.description,
    image: category.meta?.image || category.image,
    metaTitle: category.meta?.title,
    path: getDocumentPath('categories', category.slug),
    searchParams: await searchParams,
    title: category.title,
  })
}
