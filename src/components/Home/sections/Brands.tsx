import type { Payload } from 'payload'

import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

import type { HomeBrands } from '@/payload-types'

import { getDocumentPath } from '@/lib/paths'

type Props = { payload: Payload; section: HomeBrands }

/** Every brand, with its logo when it has one. */
export const Brands: React.FC<Props> = async ({ payload, section: { title } }) => {
  const { docs } = await payload.find({
    collection: 'brands',
    depth: 1,
    limit: 24,
    overrideAccess: false,
    pagination: false,
    select: { logo: true, slug: true, title: true },
    sort: 'title',
  })
  if (!docs.length) return null

  return (
    <section className="border-y">
      <div className="container py-10 lg:flex lg:items-center lg:gap-16 lg:py-14">
        <h2 className="mb-5 shrink-0 text-[1.75rem] leading-tight text-primary lg:mb-0 lg:text-4xl">
          {title}
        </h2>
        <ul className="grid flex-1 grid-cols-2 gap-x-4 lg:flex lg:flex-wrap lg:justify-between lg:gap-x-12 lg:gap-y-4">
          {docs.map((brand) => {
            const logo = brand.logo && typeof brand.logo === 'object' ? brand.logo : null
            return (
              <li key={brand.id}>
                <Link
                  className="flex min-h-14 items-center font-serif text-xl text-primary underline-offset-8 hover:underline lg:text-2xl"
                  href={getDocumentPath('brands', brand.slug)}
                >
                  {logo?.url && logo.width && logo.height ? (
                    <Image
                      alt={brand.title}
                      className="h-10 w-auto max-w-36 object-contain"
                      height={logo.height}
                      quality={90}
                      src={logo.url}
                      width={logo.width}
                    />
                  ) : (
                    brand.title
                  )}
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
