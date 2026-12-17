import { ChevronLeft, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

import { t } from '@/i18n'
import { getListingHref, type ListingFilters } from '@/lib/listing/filters'
import { cn } from '@/utilities/cn'

type Props = { filters: ListingFilters; page: number; path: string; totalPages: number }

const itemClass = 'flex size-11 items-center justify-center rounded-full'

export const Pagination: React.FC<Props> = ({ filters, page, path, totalPages }) => {
  if (totalPages < 2) return null

  const href = (target: number) => getListingHref(path, { ...filters, page: target })
  const visible = Array.from({ length: totalPages }, (_, index) => index + 1).filter(
    (number) => number === 1 || number === totalPages || Math.abs(number - page) <= 1,
  )

  return (
    <nav aria-label={t.listing.pagination} className="mt-12 lg:mt-16">
      <ul className="flex items-center justify-center gap-1">
        {page > 1 ? (
          <li>
            <Link aria-label={t.listing.previous} className={itemClass} href={href(page - 1)}>
              <ChevronLeft className="size-5 rtl:rotate-180" strokeWidth={1.5} />
            </Link>
          </li>
        ) : null}
        {visible.map((number, index) => (
          <React.Fragment key={number}>
            {index > 0 && number - visible[index - 1] > 1 ? <li aria-hidden>…</li> : null}
            <li>
              <Link
                aria-current={number === page ? 'page' : undefined}
                aria-label={t.listing.page(number)}
                className={cn(
                  itemClass,
                  number === page ? 'bg-primary text-primary-foreground' : 'hover:bg-highlight',
                )}
                href={href(number)}
              >
                {number}
              </Link>
            </li>
          </React.Fragment>
        ))}
        {page < totalPages ? (
          <li>
            <Link aria-label={t.listing.next} className={itemClass} href={href(page + 1)}>
              <ChevronRight className="size-5 rtl:rotate-180" strokeWidth={1.5} />
            </Link>
          </li>
        ) : null}
      </ul>
    </nav>
  )
}
