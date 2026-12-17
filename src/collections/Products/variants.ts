import type { CollectionOverride } from '@payloadcms/plugin-ecommerce/types'
import type { Field } from 'payload'

import { adminOnly } from '@/access/adminOnly'
import { publishedVariants } from '@/access/publishedCatalog'
import { purchaseFields } from '@/fields/purchase'

import {
  updateProductAfterVariantChange,
  updateProductAfterVariantDelete,
} from './hooks/updateProductFromVariant'

/** Sizes: the plugin's variants with our price, old price, SKU and stock fields. */
export const variantsCollectionOverride: CollectionOverride = ({ defaultCollection }) => ({
  ...defaultCollection,
  access: {
    ...defaultCollection.access,
    read: publishedVariants,
    readVersions: adminOnly,
  },
  fields: [
    ...defaultCollection.fields.filter(
      (field) => 'name' in field && ['options', 'product', 'title'].includes(field.name),
    ),
    ...purchaseFields(),
  ],
  hooks: {
    ...defaultCollection.hooks,
    afterChange: [...(defaultCollection.hooks?.afterChange ?? []), updateProductAfterVariantChange],
    afterDelete: [...(defaultCollection.hooks?.afterDelete ?? []), updateProductAfterVariantDelete],
  },
})

/** Makes the customer-facing name ("Contenance", "50 ml") translatable. */
export const translatableLabel: CollectionOverride = ({ defaultCollection }) => ({
  ...defaultCollection,
  fields: defaultCollection.fields.map((field): Field =>
    'name' in field && field.name === 'label' && field.type === 'text'
      ? { ...field, localized: true }
      : field,
  ),
})
