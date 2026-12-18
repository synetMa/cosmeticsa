import type { PayloadRequest } from 'payload'

import { revalidateTag } from 'next/cache'

export const navigationTag = 'navigation'

/** Refreshes the menus when something they list is added, renamed or removed. */
export const revalidateNavigation = <T>({
  context,
  doc,
  operation,
}: {
  context: PayloadRequest['context']
  doc: T
  operation?: 'create' | 'update'
}): T => {
  // No menu lists a new draft. The admin creates one while it renders the "create" screen, where
  // Next.js refuses any cache refresh.
  const isNewDraft =
    operation === 'create' && (doc as { _status?: null | string })?._status === 'draft'

  if (!context.disableRevalidate && !isNewDraft) {
    try {
      revalidateTag(navigationTag, { expire: 0 })
    } catch (error) {
      // Scripts and tests run outside Next.js, where there is no cache to refresh.
      if (!(error instanceof Error && error.message.includes('static generation store'))) {
        throw error
      }
    }
  }

  return doc
}
