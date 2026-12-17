import React from 'react'

import { cn } from '@/utilities/cn'

type Props = { as?: 'h1' | 'h2'; className?: string; text?: null | string; title: string }

export const SectionHeading: React.FC<Props> = ({ as: Heading = 'h2', className, text, title }) => (
  <div className={cn('mb-6 lg:mb-10', className)}>
    <Heading className="text-[1.75rem] leading-tight text-primary lg:text-5xl">{title}</Heading>
    {text ? (
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground lg:mt-4 lg:text-base">{text}</p>
    ) : null}
  </div>
)
