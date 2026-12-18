import type { Metadata } from 'next'

import configPromise from '@payload-config'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import React from 'react'

import { PostCard } from '@/components/Blog/PostCard'
import { Pagination } from '@/components/Listing/Pagination'
import { SectionHeading } from '@/components/SectionHeading'
import { Button } from '@/components/ui/button'
import { t } from '@/i18n'
import { findPosts } from '@/lib/blog/posts'
import { emptyFilters, parseFilters, type SearchParams } from '@/lib/listing/filters'
import { getListingMetadata } from '@/lib/listing/metadata'
import { collectionPaths } from '@/lib/paths'
import { cn } from '@/utilities/cn'
import { getCachedGlobal } from '@/utilities/getGlobals'

type Props = { searchParams: Promise<SearchParams> }

const path = collectionPaths.posts
const getTexts = async () => {
  const { blog } = await getCachedGlobal('listings')()
  return { text: blog?.text, title: blog?.title || t.blog.title }
}

export default async function BlogPage({ searchParams }: Props) {
  const { page } = parseFilters(await searchParams)
  const payload = await getPayload({ config: configPromise })
  const [texts, { docs, totalPages }] = await Promise.all([getTexts(), findPosts(payload, page)])
  if (!docs.length && page > 1) notFound()

  // The newest article is shown larger, on the first page only.
  const featured = page === 1 ? docs[0] : null
  const others = featured ? docs.slice(1) : docs

  return (
    <div className="container pt-8 pb-16 lg:pt-14 lg:pb-28">
      <SectionHeading as="h1" {...texts} />

      {featured ? <PostCard featured post={featured} /> : null}
      {others.length ? (
        <div
          className={cn(
            'grid gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-3 lg:gap-y-16',
            featured && 'mt-12 lg:mt-20',
          )}
        >
          {others.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      ) : null}
      {docs.length ? null : (
        <div className="flex flex-col items-center gap-6 bg-surface px-4 py-20 text-center">
          <p className="text-lg">{t.blog.empty}</p>
          <Button asChild variant="outline">
            <Link href="/shop">{t.cart.discover}</Link>
          </Button>
        </div>
      )}

      <Pagination filters={emptyFilters} page={page} path={path} totalPages={totalPages} />
    </div>
  )
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { text, title } = await getTexts()
  return getListingMetadata({ description: text, path, searchParams: await searchParams, title })
}
