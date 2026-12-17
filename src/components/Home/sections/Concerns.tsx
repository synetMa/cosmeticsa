import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

import type { HomeConcerns } from '@/payload-types'

import { SectionHeading } from '@/components/SectionHeading'
import { emptyFilters, getListingHref } from '@/lib/listing/filters'
import { getFilterOptions } from '@/lib/listing/options'

/** Skin concerns, each one opening the shop with its filter on. */
export const Concerns: React.FC<{ section: HomeConcerns }> = async ({
  section: { text, title },
}) => {
  const { concerns } = await getFilterOptions()
  if (!concerns.length) return null

  return (
    <section className="bg-surface">
      <div className="container py-12 lg:grid lg:grid-cols-2 lg:gap-16 lg:py-20">
        <SectionHeading text={text} title={title} />
        <ul className="border-t">
          {concerns.map(({ id, slug, title: concern }) => (
            <li className="border-b" key={id}>
              <Link
                className="group flex items-center justify-between gap-4 py-4 font-serif text-xl text-primary transition-[padding] hover:bg-highlight hover:px-5 lg:py-6 lg:text-[1.75rem]"
                href={getListingHref('/shop', { ...emptyFilters, concerns: [slug] })}
              >
                {concern}
                <ArrowRight
                  aria-hidden
                  className="size-5 shrink-0 lg:size-6 rtl:rotate-180"
                  strokeWidth={1.25}
                />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
