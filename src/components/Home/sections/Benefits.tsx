import React from 'react'

import type { HomeBenefits } from '@/payload-types'

import { StoreIcon } from '@/components/StoreIcon'

export const Benefits: React.FC<{ section: HomeBenefits }> = ({ section: { items } }) => (
  <section className="border-b">
    <ul className="container grid grid-cols-2 gap-x-4 gap-y-7 py-8 lg:flex lg:gap-10 lg:py-10">
      {items.map(({ id, icon, text, title }, index) => (
        <li
          className="flex flex-col gap-3 text-sm lg:flex-1 lg:flex-row lg:items-center lg:gap-4"
          key={id ?? index}
        >
          <StoreIcon className="size-8 shrink-0 text-primary lg:size-10" icon={icon} />
          <div>
            <h2 className="font-sans font-medium leading-snug tracking-normal">{title}</h2>
            {text ? <p className="mt-1 leading-snug text-muted-foreground">{text}</p> : null}
          </div>
        </li>
      ))}
    </ul>
  </section>
)
