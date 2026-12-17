import type { Metadata } from 'next'

import React from 'react'

import type { SearchParams } from '@/lib/listing/filters'

import { Listing } from '@/components/Listing'
import { t } from '@/i18n'
import { getListingMetadata } from '@/lib/listing/metadata'
import { getCachedGlobal } from '@/utilities/getGlobals'

type Props = { searchParams: Promise<SearchParams> }

const path = '/shop'
const getTexts = async () => {
  const { shop } = await getCachedGlobal('listings')()
  return { text: shop?.text, title: shop?.title || t.listing.shop }
}

export default async function ShopPage({ searchParams }: Props) {
  return <Listing {...await getTexts()} path={path} searchParams={await searchParams} />
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { text, title } = await getTexts()
  return getListingMetadata({ description: text, path, searchParams: await searchParams, title })
}
