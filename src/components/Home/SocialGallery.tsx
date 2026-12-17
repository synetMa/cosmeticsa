import Image from 'next/image'
import React from 'react'

import { t } from '@/i18n'
import { getCachedGlobal } from '@/utilities/getGlobals'

export const SocialGallery: React.FC = async () => {
  const { gallery, handle, profiles } = await getCachedGlobal('social', 1)()
  const images = (gallery ?? []).flatMap(({ id, image, url }) =>
    typeof image === 'object' && image.url ? [{ id, alt: image.alt, src: image.url, url }] : [],
  )
  if (!images.length) return null

  const profileUrl =
    profiles?.find(({ platform }) => platform === 'instagram')?.url ?? profiles?.[0]?.url

  return (
    <section className="py-12 lg:py-24">
      <div className="container mb-6 flex items-baseline justify-between gap-4 lg:mb-10">
        <h2 className="shrink-0 text-[1.75rem] text-primary lg:text-5xl">{t.social.follow}</h2>
        {handle ? (
          <p className="truncate font-serif lg:text-xl">
            {profileUrl ? (
              <a
                className="underline-offset-4 hover:underline"
                href={profileUrl}
                rel="noopener noreferrer"
                target="_blank"
              >
                {handle}
              </a>
            ) : (
              handle
            )}
          </p>
        ) : null}
      </div>

      <ul className="flex snap-x gap-3 overflow-x-auto scroll-px-4 px-4 pb-2 md:scroll-px-8 md:px-8 lg:gap-6 xl:mx-auto xl:max-w-360 xl:scroll-px-20 xl:px-20">
        {images.map(({ id, alt, src, url }, index) => {
          const picture = (
            <Image
              alt={alt}
              className="object-cover"
              fill
              quality={90}
              sizes="(min-width: 64rem) 20vw, 60vw"
              src={src}
            />
          )
          return (
            <li
              className="relative aspect-square w-[60vw] max-w-72 shrink-0 snap-start overflow-hidden bg-surface lg:w-auto lg:min-w-48 lg:max-w-none lg:flex-1"
              key={id ?? index}
            >
              {url ? (
                <a
                  aria-label={alt || t.social.image(index + 1)}
                  className="block size-full -outline-offset-4"
                  href={url}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {picture}
                </a>
              ) : (
                picture
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
