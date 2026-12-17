import type { Metadata } from 'next'

import type { Page, Product } from '@/payload-types'

import { getStore } from '@/lib/navigation'

import { mergeOpenGraph } from './mergeOpenGraph'
import { getServerSideURL } from './getURL'

export const generateMeta = async ({ doc }: { doc: null | Page | Product }): Promise<Metadata> => {
  const image = doc?.meta?.image
  const title = doc?.meta?.title || doc?.title || (await getStore()).name
  const description = doc?.meta?.description || undefined

  return {
    description,
    openGraph: await mergeOpenGraph({
      description,
      images:
        image && typeof image === 'object' && image.url
          ? [{ url: `${getServerSideURL()}${image.url}` }]
          : undefined,
      title,
    }),
    title,
  }
}
