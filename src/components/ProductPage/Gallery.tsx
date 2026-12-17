'use client'

import { ArrowDown, ArrowUp } from 'lucide-react'
import Image from 'next/image'
import React, { useCallback, useEffect, useRef, useState } from 'react'

import { t } from '@/i18n'
import { cn } from '@/utilities/cn'

import { useOffer } from './OfferProvider'

export type GalleryImage = {
  alt: string
  isJpeg: boolean
  /** The size this photo belongs to. */
  optionID?: number
  url: string
}

type Props = { badge?: null | string; images: GalleryImage[] }

const VISIBLE_THUMBNAILS = 6

/** Swipe between photos on mobile; thumbnails beside the photo on desktop. */
export const Gallery: React.FC<Props> = ({ badge, images }) => {
  const { offer } = useOffer()
  const track = useRef<HTMLDivElement>(null)
  const thumbnails = useRef<HTMLDivElement>(null)
  const [current, setCurrent] = useState(0)

  const goTo = useCallback((index: number) => {
    const element = track.current
    const slide = element?.children[index] as HTMLElement | undefined
    if (element && slide) element.scrollTo({ left: slide.offsetLeft })
  }, [])

  const photoOfSize = images.findIndex(
    ({ optionID }) => optionID !== undefined && offer?.optionIDs.includes(optionID),
  )
  useEffect(() => {
    if (photoOfSize >= 0) goTo(photoOfSize)
  }, [goTo, photoOfSize])

  useEffect(() => {
    const list = thumbnails.current
    const item = list?.children[current] as HTMLElement | undefined
    if (list && item) {
      list.scrollTo({ top: item.offsetTop - (list.clientHeight - item.clientHeight) / 2 })
    }
  }, [current])

  const onScroll = () => {
    const element = track.current
    if (!element?.clientWidth) return
    const index = Math.round(Math.abs(element.scrollLeft) / element.clientWidth)
    setCurrent(Math.min(images.length - 1, Math.max(0, index)))
  }

  const hasThumbnails = images.length > 1
  const arrowClass =
    'absolute start-1/2 z-10 flex size-7 -translate-x-1/2 cursor-pointer items-center justify-center rounded-full border border-primary/60 bg-background text-primary disabled:cursor-default disabled:text-primary/40 rtl:translate-x-1/2'

  return (
    <section
      aria-label={t.product.gallery}
      className={cn(
        '-mx-4 md:-mx-8 lg:mx-0',
        hasThumbnails && 'lg:grid lg:grid-cols-[6.25rem_minmax(0,1fr)] lg:gap-4',
      )}
    >
      {hasThumbnails ? (
        <div className="relative hidden lg:block">
          {images.length > VISIBLE_THUMBNAILS ? (
            <>
              <button
                aria-label={t.product.previousPhoto}
                className={cn(arrowClass, '-top-3.5')}
                disabled={current === 0}
                onClick={() => goTo(current - 1)}
                type="button"
              >
                <ArrowUp className="size-4" strokeWidth={1.5} />
              </button>
              <button
                aria-label={t.product.nextPhoto}
                className={cn(arrowClass, '-bottom-3.5')}
                disabled={current === images.length - 1}
                onClick={() => goTo(current + 1)}
                type="button"
              >
                <ArrowDown className="size-4" strokeWidth={1.5} />
              </button>
            </>
          ) : null}
          <div
            className="absolute inset-0 flex flex-col gap-2 overflow-y-auto [scrollbar-width:none] motion-safe:scroll-smooth"
            ref={thumbnails}
          >
            {images.map((image, index) => (
              <button
                aria-current={index === current}
                aria-label={t.product.photo(index + 1)}
                className={cn(
                  'relative aspect-square w-full shrink-0 cursor-pointer overflow-hidden border bg-surface -outline-offset-2',
                  index === current ? 'border-primary' : 'border-transparent',
                )}
                key={`${index}-${image.url}`}
                onClick={() => goTo(index)}
                type="button"
              >
                <Image
                  alt=""
                  className={cn('object-cover', image.isJpeg && 'mix-blend-multiply')}
                  fill
                  quality={90}
                  sizes="100px"
                  src={image.url}
                />
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="relative">
        <div
          className="relative flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] motion-safe:scroll-smooth"
          onScroll={onScroll}
          ref={track}
          // Reachable with the keyboard, so the arrow keys can scroll it.
          tabIndex={hasThumbnails ? 0 : undefined}
        >
          {images.map((image, index) => (
            <div
              className="relative aspect-square w-full shrink-0 snap-center bg-surface lg:aspect-[9/10]"
              key={`${index}-${image.url}`}
            >
              <Image
                alt={image.alt}
                className={cn(
                  // The first photo is the packshot: never cut it.
                  index === 0 ? 'object-contain' : 'object-cover',
                  image.isJpeg && 'mix-blend-multiply',
                )}
                fill
                preload={index === 0}
                quality={90}
                sizes="(min-width: 64rem) 42vw, 100vw"
                src={image.url}
              />
            </div>
          ))}
        </div>
        {badge ? (
          <span className="absolute start-4 top-4 rounded-full border border-primary bg-background/60 px-3 py-0.5 text-xs uppercase leading-5 tracking-label text-primary">
            {badge}
          </span>
        ) : null}
      </div>

      {hasThumbnails ? (
        <div aria-hidden className="mt-4 flex justify-center gap-2 lg:hidden">
          {images.map(({ url }, index) => (
            <span
              className={cn(
                'size-2.5 rounded-full border border-primary transition-colors',
                index === current && 'bg-primary',
              )}
              key={`${index}-${url}`}
            />
          ))}
        </div>
      ) : null}
    </section>
  )
}
