import {
  CircleCheck,
  Droplet,
  FlaskConical,
  Heart,
  Leaf,
  type LucideIcon,
  Recycle,
  ShieldCheck,
  Stethoscope,
  Sun,
  Truck,
} from 'lucide-react'
import React from 'react'

import type { Product, TrustIcon } from '@/payload-types'

const icons: Record<TrustIcon['icon'], LucideIcon> = {
  check: CircleCheck,
  doctor: Stethoscope,
  drop: Droplet,
  flask: FlaskConical,
  heart: Heart,
  leaf: Leaf,
  recycle: Recycle,
  shield: ShieldCheck,
  sun: Sun,
  truck: Truck,
}

export const TrustIcons: React.FC<{ items: Product['trustIcons'] }> = ({ items }) => {
  const shown = (items ?? []).filter((item) => typeof item === 'object')
  if (!shown.length) return null

  return (
    <ul className="mt-6 flex justify-around gap-2 bg-surface px-2 py-5 lg:px-4">
      {shown.map(({ id, icon, title }) => {
        const Icon = icons[icon] ?? CircleCheck
        return (
          <li
            className="flex max-w-28 flex-1 flex-col items-center gap-2 text-center text-xs leading-tight text-primary lg:text-[0.8125rem]"
            key={id}
          >
            <Icon aria-hidden className="size-7 lg:size-8" strokeWidth={1.1} />
            {title}
          </li>
        )
      })}
    </ul>
  )
}
