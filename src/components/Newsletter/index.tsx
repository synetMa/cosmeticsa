import Image from 'next/image'
import React from 'react'

import { getCachedGlobal } from '@/utilities/getGlobals'

import { NewsletterForm } from './NewsletterForm'

export const Newsletter: React.FC = async () => {
  const { buttonLabel, enabled, eyebrow, image, placeholder, text, title } = await getCachedGlobal(
    'newsletter',
    1,
  )()
  if (!enabled || !title) return null

  const picture = image && typeof image === 'object' && image.url ? image.url : null

  return (
    <section className="relative isolate overflow-hidden bg-primary text-white [--ring:#ffffff]">
      {picture ? (
        <div className="absolute inset-x-0 top-0 -z-10 h-80 lg:inset-y-0 lg:end-0 lg:start-1/2 lg:h-auto">
          <Image
            alt=""
            className="object-cover"
            fill
            quality={90}
            sizes="(min-width: 64rem) 50vw, 100vw"
            src={picture}
          />
          <div className="absolute -inset-px bg-linear-to-t from-primary via-primary/80 via-45% to-transparent lg:via-50% lg:bg-linear-to-r lg:via-primary/30 rtl:lg:bg-linear-to-l" />
        </div>
      ) : null}

      <div className={`container pb-12 lg:py-28 ${picture ? 'pt-52' : 'pt-12'}`}>
        <div className="lg:max-w-[34rem]">
          {eyebrow ? (
            <p className="mb-2 text-sm uppercase tracking-label text-star lg:mb-4">{eyebrow}</p>
          ) : null}
          <h2 className="text-[2.125rem] leading-[1.08] lg:text-[3.25rem]">{title}</h2>
          {text ? (
            <p className="mt-3 mb-6 text-sm leading-relaxed lg:mt-6 lg:mb-9 lg:text-base">{text}</p>
          ) : null}
          <NewsletterForm buttonLabel={buttonLabel} placeholder={placeholder} />
        </div>
      </div>
    </section>
  )
}
