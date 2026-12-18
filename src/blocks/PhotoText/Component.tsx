import Image from 'next/image'
import React from 'react'

import type { PhotoTextBlock as Props } from '@/payload-types'

import { Paragraphs } from '@/components/Paragraphs'
import { frenchSpaces } from '@/lib/frenchSpaces'
import { cn } from '@/utilities/cn'

export const PhotoTextBlock: React.FC<Props> = ({
  image,
  imageSide,
  imageStyle,
  signature,
  text,
  title,
}) => {
  const atEnd = imageSide === 'end'
  const isEdge = imageStyle === 'edge'
  // Lines the text up with the page margins while the photo reaches the edge of the screen.
  const margin = 'max(2rem, calc((100vw - 90rem) / 2 + 5rem))'

  return (
    <section
      className={cn(
        'grid lg:items-center',
        isEdge
          ? 'lg:grid-cols-2'
          : cn(
              'container gap-8 py-16 lg:gap-24 lg:py-28',
              atEnd ? 'lg:grid-cols-[6fr_5fr]' : 'lg:grid-cols-[5fr_6fr]',
            ),
      )}
    >
      {typeof image === 'object' && image.url ? (
        <div
          className={cn(
            'relative overflow-hidden bg-surface',
            isEdge ? 'h-80 lg:h-full lg:min-h-152' : 'aspect-4/5',
            atEnd && 'lg:order-last',
          )}
        >
          <Image
            alt={image.alt}
            className={cn('object-cover', isEdge && 'object-top')}
            fill
            quality={90}
            sizes="(min-width: 64rem) 50vw, 100vw"
            src={image.url}
          />
        </div>
      ) : null}
      <div
        className={cn(
          isEdge && 'px-4 pt-14 pb-16 md:px-8 lg:py-24',
          isEdge && (atEnd ? 'lg:ps-(--page-margin) lg:pe-20' : 'lg:ps-20 lg:pe-(--page-margin)'),
        )}
        style={{ '--page-margin': margin } as React.CSSProperties}
      >
        <h2 className="text-balance text-[2rem] leading-[1.15] text-primary lg:text-5xl">
          {frenchSpaces(title)}
        </h2>
        <Paragraphs className="mt-5 max-w-xl text-[1.0625rem] leading-relaxed" text={text} />
        {signature ? (
          <p className="mt-5 font-serif text-[1.375rem] text-primary">{signature}</p>
        ) : null}
      </div>
    </section>
  )
}
