import type { Metadata } from 'next'

import React from 'react'

import type { SearchParams } from '@/lib/listing/filters'

import { Listing } from '@/components/Listing'
import { t } from '@/i18n'
import { getListingMetadata } from '@/lib/listing/metadata'
import { getCachedGlobal } from '@/utilities/getGlobals'

type Props = { searchParams: Promise<SearchParams> }

const path = '/offers'
const getTexts = async () => {
  const { offers } = await getCachedGlobal('listings')()
  return { text: offers?.text, title: offers?.title || t.listing.offers.title }
}

export default async function OffersPage({ searchParams }: Props) {
  return (
    <Listing
      {...await getTexts()}
      path={path}
      scope={{ onSale: true }}
      searchParams={await searchParams}
    />
  )
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { text, title } = await getTexts()
  return getListingMetadata({ description: text, path, searchParams: await searchParams, title })
}
