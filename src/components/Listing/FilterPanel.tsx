'use client'

import { Check, Minus, Plus } from 'lucide-react'
import React, { useId, useState } from 'react'

import type { CategoryOption, FilterOption } from '@/lib/listing/options'

import { Button } from '@/components/ui/button'
import { t } from '@/i18n'
import { countFilters, emptyFilters, type ListingFilters, offerKeys } from '@/lib/listing/filters'
import { cn } from '@/utilities/cn'

export type PanelOptions = {
  brands: FilterOption[]
  categories: CategoryOption[]
  concerns: FilterOption[]
  showSale: boolean
  skinTypes: FilterOption[]
}

type Props = {
  filters: ListingFilters
  onChange: (filters: ListingFilters) => void
  onView: () => void
  options: PanelOptions
  total: number
}

const toggle = <T,>(list: T[], value: T): T[] =>
  list.includes(value) ? list.filter((item) => item !== value) : [...list, value]

export const FilterPanel: React.FC<Props> = ({ filters, onChange, onView, options, total }) => {
  const name = useId()
  const count = countFilters(filters)
  const lowestLevel = Math.min(...options.categories.map(({ level }) => level))
  const change = (changes: Partial<ListingFilters>) => onChange({ ...filters, ...changes, page: 1 })

  const checkboxes = (key: 'brands' | 'concerns' | 'skinTypes', title: string) =>
    options[key].length ? (
      <Group defaultOpen={filters[key].length > 0} title={title}>
        {options[key].map((option) => (
          <Choice
            checked={filters[key].includes(option.slug)}
            key={option.slug}
            label={option.title}
            onChange={() => change({ [key]: toggle(filters[key], option.slug) })}
            type="checkbox"
          />
        ))}
      </Group>
    ) : null

  return (
    <div>
      {options.categories.length ? (
        <Group defaultOpen title={t.listing.category}>
          <Choice
            checked={!filters.category}
            label={t.listing.allCategories}
            name={name}
            onChange={() => change({ category: null })}
            type="radio"
          />
          {options.categories.map(({ level, slug, title }) => (
            <Choice
              checked={filters.category === slug}
              isNested={level > lowestLevel}
              key={slug}
              label={title}
              name={name}
              onChange={() => change({ category: slug })}
              type="radio"
            />
          ))}
        </Group>
      ) : null}

      {checkboxes('brands', t.listing.brand)}
      {checkboxes('concerns', t.listing.concern)}
      {checkboxes('skinTypes', t.listing.skinType)}

      <Group defaultOpen title={t.listing.offers.title}>
        {offerKeys
          .filter((key) => key !== 'sale' || options.showSale)
          .map((key) => (
            <Choice
              checked={filters.offers.includes(key)}
              key={key}
              label={t.listing.offers[key]}
              onChange={() => change({ offers: toggle(filters.offers, key) })}
              type="checkbox"
            />
          ))}
      </Group>

      <div className="sticky bottom-0 flex flex-col gap-2 bg-background py-4">
        <p className="text-sm">{t.listing.applied(count)}</p>
        <Button onClick={onView} type="button">
          {t.listing.view(total)}
        </Button>
        <Button
          disabled={count === 0}
          onClick={() => onChange({ ...emptyFilters, query: filters.query, sort: filters.sort })}
          type="button"
          variant="outline"
        >
          {t.listing.clear}
        </Button>
      </div>
    </div>
  )
}

type GroupProps = { children: React.ReactNode; defaultOpen?: boolean; title: string }

const Group: React.FC<GroupProps> = ({ children, defaultOpen = false, title }) => {
  // Only the first value counts: afterwards the shopper opens and closes the group.
  const [startsOpen] = useState(defaultOpen)

  return (
    <details className="group border-b" open={startsOpen}>
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between text-[0.9375rem] uppercase tracking-label lg:min-h-15 [&::-webkit-details-marker]:hidden">
        {title}
        <Plus aria-hidden className="size-5 group-open:hidden" strokeWidth={1.25} />
        <Minus aria-hidden className="hidden size-5 group-open:block" strokeWidth={1.25} />
      </summary>
      <fieldset className="pb-3">
        <legend className="sr-only">{title}</legend>
        {children}
      </fieldset>
    </details>
  )
}

type ChoiceProps = {
  checked: boolean
  isNested?: boolean
  label: string
  name?: string
  onChange: () => void
  type: 'checkbox' | 'radio'
}

const Choice: React.FC<ChoiceProps> = ({ checked, isNested, label, name, onChange, type }) => (
  <label
    className={cn(
      'flex min-h-11 cursor-pointer items-center justify-between gap-4 ps-4',
      isNested && 'ps-8 text-muted-foreground',
    )}
  >
    {label}
    <span className="relative flex size-6 shrink-0 items-center justify-center">
      <input
        checked={checked}
        className={cn(
          'peer absolute inset-0 cursor-pointer appearance-none border border-input/70 bg-background checked:border-primary checked:bg-primary',
          type === 'radio' ? 'rounded-full' : 'rounded-sm',
        )}
        name={name}
        onChange={onChange}
        type={type}
      />
      {type === 'radio' ? (
        <span
          aria-hidden
          className="pointer-events-none relative hidden size-2 rounded-full bg-white peer-checked:block"
        />
      ) : (
        <Check
          aria-hidden
          className="pointer-events-none relative hidden size-4 text-white peer-checked:block"
          strokeWidth={2}
        />
      )}
    </span>
  </label>
)
