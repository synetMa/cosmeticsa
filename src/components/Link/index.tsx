import Link from 'next/link'
import React from 'react'

import { Button, type ButtonProps } from '@/components/ui/button'
import { type CMSLinkData, getLinkHref } from '@/lib/links'
import { cn } from '@/utilities/cn'

type Props = {
  appearance?: 'inline' | ButtonProps['variant']
  children?: React.ReactNode
  className?: string
  size?: ButtonProps['size'] | null
} & CMSLinkData

export const CMSLink: React.FC<Props> = ({
  appearance = 'inline',
  children,
  className,
  size,
  ...data
}) => {
  const href = getLinkHref(data)
  if (!href) return null

  const link = (
    <Link
      className={cn(className)}
      href={href}
      {...(data.newTab ? { rel: 'noopener noreferrer', target: '_blank' } : {})}
    >
      {data.label}
      {children}
    </Link>
  )

  /* Ensure we don't break any styles set by richText */
  if (appearance === 'inline') return link

  return (
    <Button
      asChild
      className={className}
      size={appearance === 'link' ? 'clear' : size}
      variant={appearance}
    >
      {link}
    </Button>
  )
}
