import type { Access, Where } from 'payload'

import { checkRole } from '@/access/utilities'

/** Visitors see published products that are not in the trash. */
export const publishedProducts: Access = ({ req: { user } }) => {
  if (user && checkRole(['admin'], user)) return true

  const where: Where[] = [{ _status: { equals: 'published' } }, { deletedAt: { exists: false } }]

  return { and: where }
}

/** A size is visible only when both the size and its product are. */
export const publishedVariants: Access = ({ req: { user } }) => {
  if (user && checkRole(['admin'], user)) return true

  const where: Where[] = [
    { _status: { equals: 'published' } },
    { deletedAt: { exists: false } },
    { 'product._status': { equals: 'published' } },
    { 'product.deletedAt': { exists: false } },
  ]

  return { and: where }
}
