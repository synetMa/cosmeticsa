import type { PayloadRequest } from 'payload'

import { revalidateTag } from 'next/cache'

export const navigationTag = 'navigation'

/** Refreshes the menus when something they list is added, renamed or removed. */
export const revalidateNavigation = <T>({
  context,
  doc,
}: {
  context: PayloadRequest['context']
  doc: T
}): T => {
  if (!context.disableRevalidate) {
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
