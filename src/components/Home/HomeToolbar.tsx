'use client'

import { Funnel } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import React from 'react'

import { SortSelect } from '@/components/Listing/SortSelect'
import { t } from '@/i18n'
import { emptyFilters, getListingHref } from '@/lib/listing/filters'

/** The same row as in the shop. Filtering or sorting from the home page opens the shop. */
export const HomeToolbar: React.FC = () => {
  const router = useRouter()

  return (
    <div className="flex items-center justify-between gap-4">
      <Link
        className="-ms-1 flex min-h-11 items-center gap-2.5 px-1 text-base lg:text-lg"
        href="/shop?filtres=1"
      >
        <Funnel aria-hidden className="size-5" strokeWidth={1.5} />
        {t.listing.filters}
      </Link>
      <SortSelect
        onChange={(sort) => router.push(getListingHref('/shop', { ...emptyFilters, sort }))}
        value="featured"
      />
    </div>
  )
}
