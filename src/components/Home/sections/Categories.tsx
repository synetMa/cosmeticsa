import type { Payload } from 'payload'

import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

import type { HomeCategories } from '@/payload-types'

import { Scroller } from '@/components/Scroller'
import { SectionHeading } from '@/components/SectionHeading'
import { getDocumentPath } from '@/lib/paths'

type Props = { payload: Payload; section: HomeCategories }

/** Main categories with their picture. A new category appears by itself. */
export const Categories: React.FC<Props> = async ({ payload, section: { text, title } }) => {
  const { docs } = await payload.find({
    collection: 'categories',
    depth: 1,
    overrideAccess: false,
    pagination: false,
    select: { image: true, slug: true, title: true },
    sort: '_order',
    where: { parent: { exists: false } },
  })
  if (!docs.length) return null

  return (
    <section className="container py-12 lg:py-20">
      <Scroller heading={<SectionHeading className="mb-0 lg:mb-0" text={text} title={title} />}>
        {docs.map((category) => {
          const image = category.image && typeof category.image === 'object' ? category.image : null
          return (
            <li
              className="group relative w-[42%] max-w-60 shrink-0 snap-start lg:w-[calc((100%-6rem)/5)] lg:max-w-none"
              key={category.id}
            >
              <div className="relative aspect-4/5 overflow-hidden bg-highlight">
                {image?.url ? (
                  <Image
                    alt=""
                    className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.04]"
                    fill
                    quality={90}
                    sizes="(min-width: 64rem) 20vw, 42vw"
                    src={image.url}
                  />
                ) : null}
              </div>
              <h3 className="mt-3 text-base leading-tight text-primary lg:mt-4 lg:text-xl">
                <Link
                  className="underline-offset-4 outline-none after:absolute after:inset-0 group-hover:underline focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring"
                  href={getDocumentPath('categories', category.slug)}
                >
                  {category.title}
                </Link>
              </h3>
            </li>
          )
        })}
      </Scroller>
    </section>
  )
}
