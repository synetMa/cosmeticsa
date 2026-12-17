import { getImageProps } from 'next/image'
import Link from 'next/link'
import React from 'react'

import type { Home, Media } from '@/payload-types'

import { Button } from '@/components/ui/button'

import { HeroSlider } from './HeroSlider'

type Slide = NonNullable<Home['slides']>[number]

const toImage = (image: Media | null | number | undefined) =>
  image && typeof image === 'object' && image.url ? image.url : null

const Photo: React.FC<{ isFirst: boolean; slide: Slide }> = ({ isFirst, slide }) => {
  const wide = toImage(slide.image)
  const tall = toImage(slide.imageMobile)
  if (!wide) return null

  // Two different photos, one per screen shape: the browser downloads only the one it shows.
  const common = { alt: '', fill: true, quality: 90, sizes: '100vw' } as const
  const desktop = getImageProps({ ...common, src: wide }).props
  const mobile = getImageProps({ ...common, src: tall ?? wide }).props

  return (
    <picture>
      <source media="(min-width: 48rem)" sizes="100vw" srcSet={desktop.srcSet} />
      <img
        {...mobile}
        alt=""
        className={`absolute inset-0 -z-20 size-full object-cover md:object-[72%_50%] lg:object-center ${
          tall ? 'object-bottom' : 'object-[72%_50%]'
        }`}
        fetchPriority={isFirst ? 'high' : 'auto'}
        loading={isFirst ? 'eager' : 'lazy'}
        style={undefined}
      />
    </picture>
  )
}

/** Banner of the home page. Several slides make a slider. */
export const Hero: React.FC<{ fallbackTitle: string; home: Home }> = ({ fallbackTitle, home }) => {
  const slides = home.slides ?? []
  if (!slides.length) return <h1 className="sr-only">{fallbackTitle}</h1>

  return (
    <HeroSlider seconds={home.slideSeconds ?? 6} titles={slides.map(({ title }) => title)}>
      {slides.map((slide, index) => {
        // One main heading per page.
        const Heading = index === 0 ? 'h1' : 'h2'
        return (
          <React.Fragment key={slide.id ?? index}>
            <Photo isFirst={index === 0} slide={slide} />
            {/* Keeps the white text readable on any photo. */}
            <div className="absolute inset-0 -z-10 bg-linear-to-b from-black/55 via-black/20 to-transparent md:bg-linear-to-r md:from-black/50 md:to-transparent rtl:md:bg-linear-to-l" />
            <div className="container flex h-full flex-col items-start pt-8 pb-20 md:justify-center md:pt-12">
              {slide.eyebrow ? (
                <p className="mb-3 text-sm uppercase tracking-label lg:mb-5 lg:text-base">
                  {slide.eyebrow}
                </p>
              ) : null}
              <Heading className="max-w-[11em] text-[2.375rem] leading-[1.08] lg:text-[4rem]">
                {slide.title}
              </Heading>
              {slide.text ? (
                <p className="mt-4 max-w-[20rem] text-sm leading-relaxed lg:mt-6 lg:max-w-md lg:text-base">
                  {slide.text}
                </p>
              ) : null}
              {slide.buttonLabel && slide.buttonUrl ? (
                <Button
                  asChild
                  className="mt-6 bg-white text-primary hover:bg-highlight lg:mt-9"
                  size="lg"
                >
                  <Link href={slide.buttonUrl}>{slide.buttonLabel}</Link>
                </Button>
              ) : null}
            </div>
          </React.Fragment>
        )
      })}
    </HeroSlider>
  )
}
