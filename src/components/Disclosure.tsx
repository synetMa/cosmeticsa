import { Minus, Plus } from 'lucide-react'
import React from 'react'

import { cn } from '@/utilities/cn'

type Props = {
  children: React.ReactNode
  defaultOpen?: boolean
  title: string
  titleClassName?: string
}

/** A title that opens and closes its content. Works without JavaScript. */
export const Disclosure: React.FC<Props> = ({ children, defaultOpen, title, titleClassName }) => (
  <details className="group border-b" open={defaultOpen}>
    <summary
      className={cn(
        'flex cursor-pointer list-none items-start justify-between gap-6 py-5 text-primary [&::-webkit-details-marker]:hidden',
        titleClassName,
      )}
    >
      {title}
      <Plus aria-hidden className="mt-0.5 size-5 shrink-0 group-open:hidden" strokeWidth={1.25} />
      <Minus
        aria-hidden
        className="mt-0.5 hidden size-5 shrink-0 group-open:block"
        strokeWidth={1.25}
      />
    </summary>
    <div className="pb-6">{children}</div>
  </details>
)
