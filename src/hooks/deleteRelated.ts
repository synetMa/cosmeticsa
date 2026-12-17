import type { CollectionBeforeDeleteHook, CollectionSlug } from 'payload'

import { APIError } from 'payload'

/** Permanently deletes documents that make no sense without the one being deleted. */
export const deleteRelated =
  (collections: CollectionSlug[], field: string): CollectionBeforeDeleteHook =>
  async ({ id, req }) => {
    for (const collection of collections) {
      await req.payload.delete({ collection, req, trash: true, where: { [field]: { equals: id } } })
    }
  }

/** Products need a brand, so a brand in use cannot be deleted. */
export const keepBrandInUse: CollectionBeforeDeleteHook = async ({ id, req }) => {
  const { totalDocs } = await req.payload.count({
    collection: 'products',
    req,
    trash: true,
    where: { brand: { equals: id } },
  })
  if (totalDocs) {
    throw new APIError(
      `Cette marque est utilisée par ${totalDocs} produit(s). / This brand is used by ${totalDocs} product(s).`,
      409,
      undefined,
      true,
    )
  }
}
