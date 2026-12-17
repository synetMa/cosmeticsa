import type { GlobalAfterChangeHook } from 'payload'

import { revalidateTag } from 'next/cache'

/** Shows an edited global on the site immediately. Matches the tag in `getCachedGlobal`. */
export const revalidateGlobal: GlobalAfterChangeHook = ({ doc, global, req }) => {
  if (!req.context.disableRevalidate) {
    revalidateTag(`global_${global.slug}`, { expire: 0 })
  }

  return doc
}
