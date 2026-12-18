import React from 'react'

import type { OrderStepsBlock as Props } from '@/payload-types'

import { Paragraphs } from '@/components/Paragraphs'
import { frenchSpaces } from '@/lib/frenchSpaces'
import { getStore } from '@/lib/navigation'

export const OrderStepsBlock: React.FC<Props> = async ({
  slipTitle,
  steps,
  text,
  title,
  totalLabel,
  totalValue,
}) => {
  const { name } = await getStore()

  return (
    <section className="bg-highlight py-16 lg:py-28">
      <div className="container grid gap-9 lg:grid-cols-[5fr_6fr] lg:items-start lg:gap-24">
        <div className="lg:sticky lg:top-12">
          <h2 className="text-balance text-[2rem] leading-[1.15] text-primary lg:text-5xl">
            {frenchSpaces(title)}
          </h2>
          <Paragraphs className="mt-4 max-w-104 leading-relaxed" text={text} />
        </div>

        <div className="torn-edge bg-background px-5 pt-7 pb-10 md:px-9 md:pt-9 md:pb-12 lg:px-12 lg:pt-11 lg:pb-14">
          <div className="flex items-baseline justify-between gap-4 border-b border-primary pb-4">
            <p className="font-serif text-[1.375rem] text-primary">{slipTitle}</p>
            <p className="text-sm text-muted-foreground">{name}</p>
          </div>
          <ol>
            {steps.map((step, index) => (
              <li
                className="grid grid-cols-[2.25rem_1fr] border-b py-4.5 lg:grid-cols-[3.5rem_1fr] lg:py-5.5"
                key={step.id ?? index}
              >
                <span
                  aria-hidden
                  className="font-serif text-xl leading-snug text-primary lg:text-2xl"
                >
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-xl leading-snug text-primary lg:text-2xl">
                    {frenchSpaces(step.title)}
                  </h3>
                  {step.text ? (
                    <p className="mt-1 text-[0.9375rem] text-muted-foreground lg:text-base">
                      {step.text}
                    </p>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
          {totalLabel && totalValue ? (
            <p className="flex justify-between gap-4 pt-5 font-medium">
              <span>{totalLabel}</span>
              <span className="text-end">{totalValue}</span>
            </p>
          ) : null}
        </div>
      </div>
    </section>
  )
}
