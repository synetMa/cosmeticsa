'use client'

import React, { useId } from 'react'

import { PillSelect } from '@/components/ui/pill-select'
import { t } from '@/i18n'
import { type SortKey, sortKeys } from '@/lib/listing/filters'

type Props = { onChange: (sort: SortKey) => void; value: SortKey }

export const SortSelect: React.FC<Props> = ({ onChange, value }) => {
  const id = useId()

  return (
    <div className="flex min-w-0 items-center gap-3">
      <label className="shrink-0 text-sm text-muted-foreground lg:text-base" htmlFor={id}>
        {t.listing.sort}
      </label>
      <PillSelect
        className="lg:min-w-44"
        id={id}
        onChange={(event) => onChange(event.target.value as SortKey)}
        value={value}
      >
        {sortKeys.map((key) => (
          <option key={key} value={key}>
            {t.listing.sorts[key]}
          </option>
        ))}
      </PillSelect>
    </div>
  )
}
