import type { Metadata } from 'next'

import { getStore } from '@/lib/navigation'
import { getServerSideURL } from '@/utilities/getURL'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'

import type { SearchParams } from './filters'

type Args = {
  description?: null | string
  image?: unknown
  metaTitle?: null | string
  path: string
  searchParams: SearchParams
  title: string
}

/** Search engines index the plain page only, not every combination of filters. */
export const getListingMetadata = async ({
  description,
  image,
  metaTitle,
  path,
  searchParams,
  title,
}: Args): Promise<Metadata> => {
  const url = `${getServerSideURL()}${path}`
  const fullTitle = metaTitle || `${title} | ${(await getStore()).name}`
  const imageUrl =
    image && typeof image === 'object' && 'url' in image && typeof image.url === 'string'
      ? `${getServerSideURL()}${image.url}`
      : undefined

  return {
    alternates: { canonical: url },
    description: description || undefined,
    openGraph: await mergeOpenGraph({
      description: description || undefined,
      images: imageUrl ? [{ url: imageUrl }] : undefined,
      title: fullTitle,
      url,
    }),
    robots: Object.keys(searchParams).length ? { follow: true, index: false } : undefined,
    title: fullTitle,
  }
}
