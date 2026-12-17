import React from 'react'

type Props = { as?: 'h1' | 'h2'; text?: null | string; title: string }

export const SectionHeading: React.FC<Props> = ({ as: Heading = 'h2', text, title }) => (
  <div className="mb-6 lg:mb-10">
    <Heading className="text-[1.75rem] leading-tight text-primary lg:text-5xl">{title}</Heading>
    {text ? (
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground lg:mt-4 lg:text-base">{text}</p>
    ) : null}
  </div>
)
