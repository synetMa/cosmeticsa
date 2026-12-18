import Link from 'next/link'
import React from 'react'

import type { ContactDetailsBlock as Props } from '@/payload-types'

import { Paragraphs } from '@/components/Paragraphs'
import { Button } from '@/components/ui/button'
import { frenchSpaces } from '@/lib/frenchSpaces'

const linkClass = 'underline underline-offset-4 hover:no-underline'

export const ContactDetailsBlock: React.FC<Props> = ({
  button,
  details,
  secondButton,
  text,
  title,
}) => {
  const buttons = [button, secondButton].flatMap((item) =>
    item?.label && item.url ? [{ label: item.label, url: item.url }] : [],
  )

  return (
    <section className="bg-surface py-16 lg:py-24">
      <div className="container grid gap-9 lg:grid-cols-[6fr_5fr] lg:items-center lg:gap-24">
        <div>
          <h2 className="text-balance text-[2rem] leading-[1.15] text-primary lg:text-5xl">
            {frenchSpaces(title)}
          </h2>
          <Paragraphs className="mt-4 max-w-120 leading-relaxed" text={text} />
          {buttons.length ? (
            <div className="mt-7 flex flex-wrap gap-3">
              {buttons.map(({ label, url }, index) => (
                <Button asChild key={url} size="lg" variant={index ? 'outline' : 'default'}>
                  <Link href={url}>{label}</Link>
                </Button>
              ))}
            </div>
          ) : null}
        </div>

        {details?.length ? (
          <dl className="border-b border-input/50">
            {details.map(({ id, label, url, value }, index) => (
              <div
                className="flex flex-wrap justify-between gap-x-4 gap-y-1 border-t border-input/50 py-4"
                key={id ?? index}
              >
                <dt>{label}</dt>
                <dd>
                  {url ? (
                    <Link className={linkClass} href={url}>
                      {value}
                    </Link>
                  ) : (
                    value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
    </section>
  )
}
