import Image from 'next/image'
import React from 'react'

import type { PageOpeningBlock as Props } from '@/payload-types'

import { Paragraphs } from '@/components/Paragraphs'
import { frenchSpaces } from '@/lib/frenchSpaces'

export const PageOpeningBlock: React.FC<Props> = ({ image, text, title }) => (
  <header className="relative overflow-hidden bg-[#2d2337] text-white lg:flex lg:min-h-144 lg:items-center">
    {typeof image === 'object' && image.url ? (
      <div className="relative h-76 lg:absolute lg:inset-0 lg:h-auto">
        <Image
          alt={image.alt}
          className="object-cover object-[88%_50%] lg:object-[60%_50%]"
          fill
          priority
          quality={90}
          sizes="(min-width: 64rem) 100vw, 45rem"
          src={image.url}
        />
      </div>
    ) : null}
    <div className="container relative pt-9 pb-12 lg:py-20">
      <h1 className="max-w-[11em] text-wrap text-[2.5rem] leading-[1.1] lg:text-[4.25rem] lg:leading-[1.05]">
        {frenchSpaces(title)}
      </h1>
      <Paragraphs
        className="mt-4 max-w-120 leading-relaxed text-white/90 lg:mt-6 lg:text-lg"
        text={text}
      />
    </div>
  </header>
)
