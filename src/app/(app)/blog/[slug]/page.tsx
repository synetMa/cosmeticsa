import type { Metadata } from 'next'

import configPromise from '@payload-config'
import { ArrowLeft } from 'lucide-react'
import { draftMode } from 'next/headers'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import React, { cache } from 'react'

import { PostCard } from '@/components/Blog/PostCard'
import { PostDate } from '@/components/Blog/PostDate'
import { ProductCard } from '@/components/ProductCard'
import { RichText } from '@/components/RichText'
import { SectionHeading } from '@/components/SectionHeading'
import { hasContent } from '@/components/StoreText'
import { t } from '@/i18n'
import { getPostJsonLd } from '@/lib/blog/getPostJsonLd'
import { findMorePosts, findPostProducts, getPost } from '@/lib/blog/posts'
import { getListingMetadata } from '@/lib/listing/metadata'
import { getStore } from '@/lib/navigation'
import { collectionPaths, getDocumentPath } from '@/lib/paths'

type Props = { params: Promise<{ slug: string }> }

const loadPost = cache(async (slug: string) => {
  const { isEnabled: draft } = await draftMode()
  const payload = await getPayload({ config: configPromise })
  return getPost({ draft, payload, slug: decodeURIComponent(slug) })
})

export default async function PostPage({ params }: Props) {
  const post = await loadPost((await params).slug)
  if (!post) notFound()

  const payload = await getPayload({ config: configPromise })
  const [store, products, morePosts] = await Promise.all([
    getStore(),
    findPostProducts(payload, post),
    findMorePosts(payload, post),
  ])
  const image = post.coverImage && typeof post.coverImage === 'object' ? post.coverImage : null

  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(getPostJsonLd(post, store.name)).replace(/</g, '\\u003c'),
        }}
        type="application/ld+json"
      />
      <article className="container pt-6 pb-14 lg:pt-10 lg:pb-24">
        <header className="mx-auto max-w-3xl">
          <Link
            className="inline-flex min-h-11 items-center gap-2 text-sm underline-offset-4 hover:underline"
            href={collectionPaths.posts}
          >
            <ArrowLeft aria-hidden className="size-4 rtl:rotate-180" strokeWidth={1.5} />
            {t.blog.all}
          </Link>
          <h1 className="mt-4 text-balance text-[2.125rem] leading-[1.1] text-primary lg:mt-8 lg:text-[3.25rem]">
            {post.title}
          </h1>
          {post.excerpt ? (
            <p className="mt-4 text-base leading-relaxed text-muted-foreground lg:mt-6 lg:text-lg">
              {post.excerpt}
            </p>
          ) : null}
          <p className="mt-4 flex flex-wrap gap-x-4 text-sm text-muted-foreground lg:mt-6">
            <PostDate date={post.publishedAt} />
            {post.author ? <span>{t.blog.author(post.author)}</span> : null}
          </p>
        </header>

        {image?.url ? (
          <div className="relative mx-auto mt-8 aspect-3/2 max-w-5xl overflow-hidden bg-surface lg:mt-12">
            <Image
              alt={image.alt}
              className="object-cover"
              fill
              priority
              quality={90}
              sizes="(min-width: 64rem) 64rem, 100vw"
              src={image.url}
            />
          </div>
        ) : null}

        {hasContent(post.content) ? (
          <RichText
            className="mx-auto mt-8 max-w-3xl text-base leading-relaxed wrap-break-word lg:mt-12 lg:text-lg [&_:is(h2,h3,h4)]:font-normal [&_:is(h2,h3,h4)]:text-primary"
            data={post.content}
            enableGutter={false}
          />
        ) : null}
      </article>

      {products.length ? (
        <section className="container pb-14 lg:pb-24">
          <SectionHeading title={t.blog.products} />
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-14">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      ) : null}

      {morePosts.length ? (
        <section className="container pb-14 lg:pb-24">
          <SectionHeading title={t.blog.more} />
          <div className="grid gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
            {morePosts.map((item) => (
              <PostCard as="h3" key={item.id} post={item} />
            ))}
          </div>
        </section>
      ) : null}
    </>
  )
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await loadPost((await params).slug)
  if (!post) notFound()

  const metadata = await getListingMetadata({
    description: post.meta?.description || post.excerpt,
    image: post.meta?.image || post.coverImage,
    metaTitle: post.meta?.title,
    path: getDocumentPath('posts', post.slug),
    searchParams: {},
    title: post.title,
  })
  return post._status === 'published'
    ? metadata
    : { ...metadata, robots: { follow: false, index: false } }
}
