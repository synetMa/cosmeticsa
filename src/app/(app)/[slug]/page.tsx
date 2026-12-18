import type { Metadata } from 'next'

import { isFullWidth } from '@/blocks/isFullWidth'
import { RenderBlocks } from '@/blocks/RenderBlocks'
import { SectionHeading } from '@/components/SectionHeading'
import { hasContent } from '@/components/StoreText'
import { RenderHero } from '@/heros/RenderHero'
import { cn } from '@/utilities/cn'
import { generateMeta } from '@/utilities/generateMeta'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { draftMode } from 'next/headers'
import React from 'react'

import { notFound } from 'next/navigation'

type Args = {
  params: Promise<{
    slug?: string
  }>
}

export default async function Page({ params }: Args) {
  const { slug = 'home' } = await params

  const page = await queryPageBySlug({
    slug,
  })

  if (!page) {
    return notFound()
  }

  const { hero, layout, title } = page
  // Without a banner text or an opening photo, the page opens with its title.
  const hasHero = hero.type !== 'none' && hasContent(hero.richText)
  const startsWithPhoto = !hasHero && layout[0]?.blockType === 'pageOpening'

  return (
    <article
      className={cn(
        !startsWithPhoto && 'pt-8 lg:pt-14',
        !isFullWidth(layout.at(-1)) && 'pb-16 lg:pb-28',
      )}
    >
      {!hasHero && !startsWithPhoto ? (
        <div className="container">
          <SectionHeading as="h1" className="mb-0 lg:mb-0" title={title} />
        </div>
      ) : null}
      <RenderHero {...hero} />
      <RenderBlocks blocks={layout} />
    </article>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug = 'home' } = await params

  const page = await queryPageBySlug({
    slug,
  })

  return generateMeta({ doc: page })
}

const queryPageBySlug = async ({ slug }: { slug: string }) => {
  const { isEnabled: draft } = await draftMode()

  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: 'pages',
    draft,
    limit: 1,
    overrideAccess: draft,
    pagination: false,
    where: {
      and: [
        {
          slug: {
            equals: slug,
          },
        },
        ...(draft ? [] : [{ _status: { equals: 'published' } }]),
      ],
    },
  })

  return result.docs?.[0] || null
}
