import type { Post } from '@/payload-types'

import { getDocumentPath } from '@/lib/paths'
import { getServerSideURL } from '@/utilities/getURL'

/** The article in the form search engines read. */
export const getPostJsonLd = (post: Post, storeName: string) => {
  const site = getServerSideURL()
  const image = post.coverImage

  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    author: post.author
      ? { '@type': 'Person', name: post.author }
      : { '@type': 'Organization', name: storeName },
    dateModified: post.updatedAt,
    datePublished: post.publishedAt || undefined,
    description: post.excerpt || undefined,
    headline: post.title,
    image: image && typeof image === 'object' && image.url ? `${site}${image.url}` : undefined,
    publisher: { '@type': 'Organization', name: storeName },
    url: `${site}${getDocumentPath('posts', post.slug)}`,
  }
}
