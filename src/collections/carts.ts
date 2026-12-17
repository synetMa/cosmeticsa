import type { CollectionOverride } from '@payloadcms/plugin-ecommerce/types'
import type { CollectionBeforeValidateHook } from 'payload'

import { checkRole } from '@/access/utilities'
import { label } from '@/lib/label'

/** A cart belongs to whoever is signed in. Nobody can put one in another customer's name. */
const setOwner: CollectionBeforeValidateHook = ({ data, req }) => {
  if (!data || req.payloadAPI === 'local' || checkRole(['admin'], req.user)) return data
  if (req.user) return { ...data, customer: req.user.id }

  const { customer: _ignored, ...rest } = data
  return rest
}

export const cartsCollectionOverride: CollectionOverride = ({ defaultCollection }) => ({
  ...defaultCollection,
  admin: { ...defaultCollection.admin, group: label('Ventes', 'Sales') },
  hooks: {
    ...defaultCollection.hooks,
    beforeValidate: [...(defaultCollection.hooks?.beforeValidate ?? []), setOwner],
  },
})
