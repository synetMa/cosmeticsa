import type { PreviewSearchParams } from '@/app/(app)/next/preview/route'
import type { PayloadRequest } from 'payload'

import { type CollectionWithPage, getDocumentPath } from '@/lib/paths'

type Props = {
  collection: CollectionWithPage
  req: PayloadRequest
  slug: null | string | undefined
}

export const generatePreviewPath = ({ collection, slug }: Props) => {
  if (!slug) return null

  const params = new URLSearchParams({
    path: getDocumentPath(collection, slug),
    previewSecret: process.env.PREVIEW_SECRET || '',
  } satisfies PreviewSearchParams)

  return `/next/preview?${params.toString()}`
}
