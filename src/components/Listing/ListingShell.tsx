'use client'

import { Funnel } from 'lucide-react'
import { useRouter } from 'next/navigation'
import React, { useOptimistic, useRef, useState, useSyncExternalStore, useTransition } from 'react'

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { t } from '@/i18n'
import { countFilters, getListingHref, type ListingFilters } from '@/lib/listing/filters'
import { cn } from '@/utilities/cn'

import { FilterPanel, type PanelOptions } from './FilterPanel'
import { SortSelect } from './SortSelect'

const desktop = '(min-width: 64rem)'

const useIsDesktop = () =>
  useSyncExternalStore(
    (onChange) => {
      const media = window.matchMedia(desktop)
      media.addEventListener('change', onChange)
      return () => media.removeEventListener('change', onChange)
    },
    () => window.matchMedia(desktop).matches,
    () => true,
  )

type Props = {
  /** Heading, product grid and page links, drawn on the server. */
  children: React.ReactNode
  filters: ListingFilters
  options: PanelOptions
  path: string
  startsOpen: boolean
  total: number
}

/**
 * Filters and sorting around the product grid. Every choice goes into the address, and the
 * server answers with the new products and count.
 */
export const ListingShell: React.FC<Props> = ({
  children,
  filters,
  options,
  path,
  startsOpen,
  total,
}) => {
  const router = useRouter()
  const isDesktop = useIsDesktop()
  const results = useRef<HTMLDivElement>(null)
  const [isPending, startTransition] = useTransition()
  const [current, setCurrent] = useOptimistic(filters)
  const [isSidebarOpen, setIsSidebarOpen] = useState(startsOpen || countFilters(filters) > 0)
  const [isSheetOpen, setIsSheetOpen] = useState(startsOpen)

  const change = (next: ListingFilters) =>
    startTransition(() => {
      setCurrent(next)
      router.replace(getListingHref(path, next), { scroll: false })
    })

  const viewResults = () => {
    setIsSheetOpen(false)
    results.current?.scrollIntoView({ block: 'start' })
    results.current?.focus({ preventScroll: true })
  }

  const panel = (
    <FilterPanel
      filters={current}
      onChange={change}
      onView={viewResults}
      options={options}
      total={total}
    />
  )
  const count = countFilters(current)
  const toggleClass = '-ms-1 min-h-11 cursor-pointer items-center gap-2.5 px-1 text-base lg:text-lg'

  return (
    <div className="container pt-6 pb-16 lg:pt-8 lg:pb-28">
      <div className="flex items-center justify-between gap-4">
        <button
          aria-haspopup="dialog"
          className={cn(toggleClass, 'flex lg:hidden')}
          onClick={() => setIsSheetOpen(true)}
          type="button"
        >
          <Funnel aria-hidden className="size-5" strokeWidth={1.5} />
          {t.listing.filters}
          {count ? ` (${count})` : null}
        </button>
        <button
          aria-expanded={isSidebarOpen}
          className={cn(toggleClass, 'hidden lg:flex')}
          onClick={() => setIsSidebarOpen((open) => !open)}
          type="button"
        >
          <Funnel aria-hidden className="size-5" strokeWidth={1.5} />
          {isSidebarOpen ? t.listing.hideFilters : t.listing.showFilters}
        </button>

        <SortSelect
          onChange={(sort) => change({ ...current, page: 1, sort })}
          value={current.sort}
        />
      </div>

      <div className="mt-6 lg:mt-9 lg:flex lg:gap-14">
        {isSidebarOpen ? (
          <aside
            aria-label={t.listing.filters}
            className="hidden w-65 shrink-0 self-start lg:sticky lg:top-4 lg:block lg:max-h-[calc(100dvh-2rem)] lg:overflow-y-auto lg:px-1"
          >
            {isDesktop ? panel : null}
          </aside>
        ) : null}

        <div
          aria-busy={isPending}
          className={cn(
            'group/listing min-w-0 flex-1 scroll-mt-4 outline-none transition-opacity duration-200',
            isPending && 'opacity-50',
          )}
          data-filters={isSidebarOpen ? 'open' : 'closed'}
          ref={results}
          tabIndex={-1}
        >
          <p className="sr-only" role="status">
            {isPending ? null : t.listing.count(total)}
          </p>
          {children}
        </div>
      </div>

      <Sheet onOpenChange={setIsSheetOpen} open={isSheetOpen && !isDesktop}>
        <SheetContent className="gap-0" side="left">
          <SheetHeader className="h-14 shrink-0 justify-center py-0">
            <SheetTitle>{t.listing.filters}</SheetTitle>
            <SheetDescription className="sr-only">{t.listing.count(total)}</SheetDescription>
          </SheetHeader>
          <div aria-busy={isPending} className="min-h-0 flex-1 overflow-y-auto px-4">
            {panel}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
