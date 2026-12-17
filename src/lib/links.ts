import { type CollectionWithPage, getDocumentPath } from './paths'

export type CMSLinkData = {
  label?: string | null
  newTab?: boolean | null
  reference?: {
    relationTo: CollectionWithPage
    value: { _status?: string | null; slug?: string | null } | number | string
  } | null
  type?: 'custom' | 'reference' | null
  url?: string | null
}

/** Address of a link chosen in the admin, or null when its target is missing or unpublished. */
export const getLinkHref = ({ type, reference, url }: CMSLinkData): null | string => {
  if (type !== 'reference') return url || null

  const target = reference?.value
  if (!reference || typeof target !== 'object' || !target.slug) return null
  if (target._status && target._status !== 'published') return null

  return getDocumentPath(reference.relationTo, target.slug)
}
