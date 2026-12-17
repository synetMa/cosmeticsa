import React from 'react'

import type { Product } from '@/payload-types'

import { StoreIcon } from '@/components/StoreIcon'

export const TrustIcons: React.FC<{ items: Product['trustIcons'] }> = ({ items }) => {
  const shown = (items ?? []).filter((item) => typeof item === 'object')
  if (!shown.length) return null

  return (
    <ul className="mt-6 flex justify-around gap-2 bg-surface px-2 py-5 lg:px-4">
      {shown.map(({ id, icon, title }) => (
        <li
          className="flex max-w-28 flex-1 flex-col items-center gap-2 text-center text-xs leading-tight text-primary lg:text-[0.8125rem]"
          key={id}
        >
          <StoreIcon className="size-7 lg:size-8" icon={icon} />
          {title}
        </li>
      ))}
    </ul>
  )
}
