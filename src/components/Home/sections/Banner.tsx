import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

import type { HomeBanner } from '@/payload-types'

import { Button } from '@/components/ui/button'

export const Banner: React.FC<{ section: HomeBanner }> = ({
  section: { buttonLabel, buttonUrl, image, text, title },
}) => (
  <section className="bg-highlight lg:grid lg:min-h-120 lg:grid-cols-2">
    {typeof image === 'object' && image.url ? (
      <div className="relative h-72 lg:h-auto">
        <Image
          alt=""
          className="object-cover"
          fill
          quality={90}
          sizes="(min-width: 64rem) 50vw, 100vw"
          src={image.url}
        />
      </div>
    ) : null}
    <div className="flex flex-col items-start justify-center px-4 py-10 md:px-8 lg:px-20 lg:py-16">
      <h2 className="max-w-[12em] text-[2.125rem] leading-[1.08] text-primary lg:text-[3.25rem]">
        {title}
      </h2>
      {text ? (
        <p className="mt-3 max-w-md text-sm leading-relaxed lg:mt-6 lg:text-base">{text}</p>
      ) : null}
      {buttonLabel && buttonUrl ? (
        <Button asChild className="mt-6 lg:mt-9" size="lg">
          <Link href={buttonUrl}>{buttonLabel}</Link>
        </Button>
      ) : null}
    </div>
  </section>
)
