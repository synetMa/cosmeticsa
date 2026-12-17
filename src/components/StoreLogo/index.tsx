import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

import type { LogoImage } from '@/lib/navigation'

import { t } from '@/i18n'
import { cn } from '@/utilities/cn'

type Props = { className?: string; logo: LogoImage | null; name: string }

/** The store's logo, or its name in the heading font until a logo is uploaded. */
export const StoreLogo: React.FC<Props> = ({ className, logo, name }) => (
  <Link
    aria-label={`${name} – ${t.header.home}`}
    className={cn('block min-w-0 truncate font-serif tracking-tight', className)}
    href="/"
  >
    {logo ? (
      <Image
        alt=""
        className="h-[1.4em] w-auto"
        height={logo.height}
        src={logo.url}
        unoptimized
        width={logo.width}
      />
    ) : (
      name
    )}
  </Link>
)
