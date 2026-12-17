import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

import type { Home } from '@/payload-types'

import { Button } from '@/components/ui/button'

export const Hero: React.FC<{ fallbackTitle: string; hero: Home['hero'] }> = ({
  fallbackTitle,
  hero,
}) => {
  const image = hero?.image && typeof hero.image === 'object' ? hero.image : null

  return (
    <section className="relative isolate overflow-hidden bg-primary text-white [--ring:#ffffff]">
      {image?.url ? (
        <>
          <Image
            alt=""
            className="-z-20 object-cover object-[72%_50%] lg:object-center"
            fill
            preload
            quality={90}
            sizes="100vw"
            src={image.url}
          />
          {/* Keeps the white text readable on any photo. */}
          <div className="absolute inset-0 -z-10 bg-linear-to-b from-black/60 to-black/10 lg:bg-linear-to-r lg:from-black/55 lg:via-black/25 lg:to-transparent rtl:lg:bg-linear-to-l" />
        </>
      ) : null}

      <div className="container flex min-h-112 flex-col items-start justify-start py-20 lg:min-h-120 lg:justify-center lg:py-16">
        {hero?.eyebrow ? (
          <p className="mb-3 text-sm uppercase tracking-label lg:mb-5 lg:text-base">
            {hero.eyebrow}
          </p>
        ) : null}
        <h1 className="max-w-[12em] text-[2.625rem] leading-[1.05] lg:text-[4.25rem]">
          {hero?.title || fallbackTitle}
        </h1>
        {hero?.text ? (
          <p className="mt-5 max-w-[18rem] text-sm leading-relaxed lg:mt-7 lg:max-w-md lg:text-base">
            {hero.text}
          </p>
        ) : null}
        {hero?.buttonLabel && hero.buttonUrl ? (
          <Button
            asChild
            className="mt-7 bg-white text-primary hover:bg-highlight lg:mt-9"
            size="lg"
          >
            <Link href={hero.buttonUrl}>{hero.buttonLabel}</Link>
          </Button>
        ) : null}
      </div>
    </section>
  )
}
