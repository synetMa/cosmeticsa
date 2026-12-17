import configPromise from '@payload-config'
import Link from 'next/link'
import { getPayload } from 'payload'
import React from 'react'

import { ProductCard } from '@/components/ProductCard'
import { SectionHeading } from '@/components/SectionHeading'
import { Button } from '@/components/ui/button'
import { t } from '@/i18n'
import { parseFilters, type SearchParams } from '@/lib/listing/filters'
import { findProducts, keepKnownFilters, type ListingScope } from '@/lib/listing/findProducts'
import { getFilterOptions, withDescendants } from '@/lib/listing/options'

import { ListingShell } from './ListingShell'
import { Pagination } from './Pagination'

type Props = {
  /** Shown above the title, such as a brand's logo. */
  media?: React.ReactNode
  path: string
  scope?: ListingScope
  searchParams: SearchParams
  text?: null | string
  title: string
}

/** The page shared by the shop, categories, brands and offers. */
export const Listing: React.FC<Props> = async ({
  media,
  path,
  scope = null,
  searchParams,
  text,
  title,
}) => {
  const [payload, options] = await Promise.all([
    getPayload({ config: configPromise }),
    getFilterOptions(),
  ])
  const filters = keepKnownFilters(parseFilters(searchParams), options)
  const { docs, page, totalDocs, totalPages } = await findProducts({
    filters,
    options,
    payload,
    scope,
  })

  // A page about one category or brand does not offer that choice again.
  const inside =
    scope && 'category' in scope
      ? withDescendants(options.categories, scope.category).slice(1)
      : null
  const panelOptions = {
    ...options,
    brands: scope && 'brand' in scope ? [] : options.brands,
    categories: inside
      ? options.categories.filter(({ id }) => inside.includes(id))
      : options.categories,
    showSale: !(scope && 'onSale' in scope),
  }

  return (
    <ListingShell
      filters={filters}
      options={panelOptions}
      path={path}
      startsOpen={searchParams.filtres === '1'}
      total={totalDocs}
    >
      {media}
      <SectionHeading
        as="h1"
        text={filters.query ? t.listing.count(totalDocs) : text}
        title={filters.query ? t.listing.results(filters.query) : title}
      />

      {docs.length ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-14 lg:group-data-[filters=open]/listing:grid-cols-3">
          {docs.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-6 bg-surface px-4 py-20 text-center">
          <p className="text-lg">{t.listing.empty}</p>
          <Button asChild variant="outline">
            <Link href={path}>{t.listing.clear}</Link>
          </Button>
        </div>
      )}

      <Pagination filters={filters} page={page ?? 1} path={path} totalPages={totalPages} />
    </ListingShell>
  )
}
