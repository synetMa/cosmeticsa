import React from 'react'

import type { Product } from '@/payload-types'

import { RichText } from '@/components/RichText'

type Content = Product['description']

/** True when an editor field holds something to show, and not just empty lines. */
export const hasContent = (content: Content): content is NonNullable<Content> => {
  const isFilled = (node: unknown): boolean => {
    if (!node || typeof node !== 'object') return false
    const { type, children, text } = node as {
      children?: unknown[]
      text?: unknown
      type?: string
    }
    if (typeof text === 'string') return text.trim().length > 0
    if (Array.isArray(children)) return children.some(isFilled)
    return type !== 'linebreak' && type !== 'tab'
  }
  return Boolean(content?.root?.children.some(isFilled))
}

/** Rich text in the quiet grey style used under accordions. */
export const StoreText: React.FC<{ content: NonNullable<Content> }> = ({ content }) => (
  <RichText
    className="max-w-none text-sm leading-relaxed text-muted-foreground md:text-base [&>:first-child]:mt-0 [&>:last-child]:mb-0"
    data={content}
    enableGutter={false}
  />
)
