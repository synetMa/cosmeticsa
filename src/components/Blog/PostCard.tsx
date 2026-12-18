import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

import type { CardPost } from '@/lib/blog/posts'

import { getDocumentPath } from '@/lib/paths'
import { cn } from '@/utilities/cn'

import { PostDate } from './PostDate'

type Props = {
  as?: 'h2' | 'h3'
  /** The newest article of the blog: image and text side by side on desktop. */
  featured?: boolean
  post: CardPost
}

export const PostCard: React.FC<Props> = ({ as: Heading = 'h2', featured = false, post }) => {
  const image = post.coverImage

  return (
    <article
      className={cn(
        'group relative',
        featured && 'lg:grid lg:grid-cols-2 lg:items-center lg:gap-16',
      )}
    >
      <div className="relative aspect-3/2 overflow-hidden bg-highlight">
        {image && typeof image === 'object' && image.url ? (
          <Image
            alt=""
            className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.03]"
            fill
            priority={featured}
            quality={90}
            sizes={
              featured
                ? '(min-width: 64rem) 50vw, 100vw'
                : '(min-width: 64rem) 33vw, (min-width: 48rem) 50vw, 100vw'
            }
            src={image.url}
          />
        ) : null}
      </div>
      <div className={cn('mt-4', featured && 'lg:mt-0')}>
        <p className="text-sm text-muted-foreground">
          <PostDate date={post.publishedAt} />
        </p>
        <Heading
          className={cn(
            'mt-1.5 text-balance text-primary',
            featured
              ? 'text-[1.75rem] leading-tight lg:mt-3 lg:text-5xl'
              : 'text-[1.375rem] leading-snug',
          )}
        >
          <Link
            className="underline-offset-4 outline-none after:absolute after:inset-0 group-hover:underline focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring"
            href={getDocumentPath('posts', post.slug)}
          >
            {post.title}
          </Link>
        </Heading>
        {post.excerpt ? (
          <p
            className={cn(
              'mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground lg:text-base',
              featured && 'lg:mt-5 lg:line-clamp-5',
            )}
          >
            {post.excerpt}
          </p>
        ) : null}
      </div>
    </article>
  )
}
