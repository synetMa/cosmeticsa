import type { CollectionOverride } from '@payloadcms/plugin-ecommerce/types'
import type { Field } from 'payload'

import { adminOnlyFieldAccess } from '@/access/adminOnlyFieldAccess'
import { priceField } from '@/fields/price'
import { syncVerifiedReviews, syncVerifiedReviewsAfterDelete } from '@/hooks/syncVerifiedReviews'
import { label } from '@/lib/label'
import { normalizePhone } from '@/lib/phone'

import { calculateOrder, updateStock } from './hooks'
import { addressLine } from '../addresses'
import { orderStatuses } from './statuses'

/** Changes the plugin's fields by name, also inside tabs and rows. */
const editFields = (fields: Field[], edits: Record<string, (field: Field) => Field>): Field[] =>
  fields.map((field) => {
    if (field.type === 'tabs') {
      return {
        ...field,
        tabs: field.tabs.map((tab) => ({ ...tab, fields: editFields(tab.fields, edits) })),
      }
    }
    if (field.type === 'row') return { ...field, fields: editFields(field.fields, edits) }

    return 'name' in field && edits[field.name] ? edits[field.name](field) : field
  })

const readOnly = { readOnly: true } as const

/** What the customer bought, as it was on the day of the order. */
const snapshotFields: Field[] = [
  {
    type: 'row',
    fields: [
      { name: 'title', type: 'text', admin: readOnly, label: label('Nom', 'Name') },
      { name: 'size', type: 'text', admin: readOnly, label: label('Format', 'Size') },
      { name: 'sku', type: 'text', admin: readOnly, label: label('Référence', 'SKU') },
      priceField({
        name: 'unitPrice',
        admin: readOnly,
        label: label('Prix à l’unité', 'Unit price'),
      }),
    ],
  },
]

const edits: Record<string, (field: Field) => Field> = {
  amount: (field) =>
    ({
      ...field,
      admin: { ...field.admin, readOnly: true },
      label: label('Total', 'Total'),
    }) as Field,
  currency: (field) => ({ ...field, admin: { ...field.admin, hidden: true } }) as Field,
  items: (field) =>
    ({
      ...field,
      admin: {
        ...field.admin,
        components: { RowLabel: '@/components/admin/OrderItemLabel#OrderItemLabel' },
      },
      fields: [...(field as { fields: Field[] }).fields, ...snapshotFields],
    }) as Field,
  shippingAddress: (field) =>
    ({ ...field, fields: [addressLine], label: label('Livraison', 'Delivery') }) as Field,
  status: (field) =>
    ({
      ...field,
      admin: {
        ...field.admin,
        description: label(
          'Annuler une commande, ou la marquer comme retournée, remet ses articles en stock.',
          'Cancelling an order, or marking it as returned, puts its items back in stock.',
        ),
      },
      options: orderStatuses.map(({ label: text, value }) => ({ label: text, value })),
      required: true,
    }) as Field,
  transactions: (field) => ({ ...field, admin: { ...field.admin, hidden: true } }) as Field,
}

export const ordersCollectionOverride: CollectionOverride = ({ defaultCollection }) => ({
  ...defaultCollection,
  admin: {
    ...defaultCollection.admin,
    defaultColumns: ['id', 'createdAt', 'customerName', 'customerPhone', 'amount', 'status'],
    group: label('Ventes', 'Sales'),
    listSearchableFields: ['customerName', 'customerPhone', 'customerEmail'],
    useAsTitle: 'id',
  },
  defaultSort: '-createdAt',
  fields: [
    ...editFields(defaultCollection.fields, edits),
    {
      name: 'customerName',
      type: 'text',
      admin: { position: 'sidebar' },
      label: label('Nom', 'Name'),
      required: true,
    },
    {
      name: 'customerPhone',
      type: 'text',
      admin: {
        description: label(
          'Pour confirmer la commande. Les clients sans compte ont toujours un téléphone.',
          'To confirm the order. Customers without an account always give a phone number.',
        ),
        position: 'sidebar',
      },
      hooks: { beforeValidate: [({ value }) => normalizePhone(value) ?? value] },
      index: true,
      label: label('Téléphone', 'Phone'),
      required: true,
    },
    priceField({
      name: 'subtotal',
      admin: { position: 'sidebar', readOnly: true },
      label: label('Articles', 'Items'),
    }),
    priceField({
      name: 'deliveryFee',
      admin: { position: 'sidebar' },
      label: label('Frais de livraison', 'Delivery fee'),
    }),
    {
      // One order per cart, even when the customer clicks twice.
      name: 'cartID',
      type: 'number',
      access: { read: adminOnlyFieldAccess },
      admin: { hidden: true },
      unique: true,
    },
    {
      name: 'accessToken',
      type: 'text',
      access: { read: adminOnlyFieldAccess },
      admin: { hidden: true },
      hooks: {
        beforeValidate: [
          ({ operation, value }) =>
            operation === 'create' || !value ? crypto.randomUUID() : value,
        ],
      },
      index: true,
      unique: true,
    },
  ],
  hooks: {
    ...defaultCollection.hooks,
    afterChange: [
      ...(defaultCollection.hooks?.afterChange ?? []),
      updateStock,
      syncVerifiedReviews,
    ],
    afterDelete: [...(defaultCollection.hooks?.afterDelete ?? []), syncVerifiedReviewsAfterDelete],
    beforeChange: [...(defaultCollection.hooks?.beforeChange ?? []), calculateOrder],
  },
})
