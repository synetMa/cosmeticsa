import { ChevronDown } from 'lucide-react'
import React from 'react'

import { cn } from '@/utilities/cn'

/** The browser's own select in the store's pill shape. */
export const PillSelect: React.FC<React.ComponentProps<'select'>> = ({ className, ...props }) => (
  <div className={cn('relative min-w-0', className)}>
    <select
      className="h-11 w-full cursor-pointer appearance-none truncate rounded-full border border-primary/60 bg-background ps-4 pe-10 text-base lg:ps-5"
      {...props}
    />
    <ChevronDown
      aria-hidden
      className="pointer-events-none absolute end-4 top-1/2 size-4 -translate-y-1/2"
      strokeWidth={1.5}
    />
  </div>
)
