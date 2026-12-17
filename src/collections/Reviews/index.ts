import type { Access, CollectionConfig, Where } from 'payload'

import { adminOnly } from '@/access/adminOnly'
import { adminOnlyFieldAccess } from '@/access/adminOnlyFieldAccess'
import { checkRole } from '@/access/utilities'
import { deleteRelated } from '@/hooks/deleteRelated'
import { label } from '@/lib/label'

import { prepareReview } from './hooks/prepareReview'
import { syncReviewAfterChange, syncReviewAfterDelete } from './hooks/syncReview'

/** Everyone sees approved reviews; customers also see their own while it waits. */
const readReviews: Access = ({ req: { user } }) => {
  if (user && checkRole(['admin'], user)) return true

  const where: Where[] = [{ status: { equals: 'approved' } }]
  if (user) where.push({ customer: { equals: user.id } })

  return { or: where }
}

const adminField = { create: adminOnlyFieldAccess, update: adminOnlyFieldAccess }
const calculated = { create: () => false, update: () => false }

export const Reviews: CollectionConfig = {
  slug: 'reviews',
  access: {
    create: ({ req }) => Boolean(req.user),
    delete: adminOnly,
    read: readReviews,
    update: adminOnly,
  },
  admin: {
    defaultColumns: ['authorName', 'product', 'rating', 'status', 'createdAt'],
    group: label('Catalogue', 'Catalog'),
    useAsTitle: 'authorName',
  },
  defaultSort: '-createdAt',
  fields: [
    {
      name: 'product',
      type: 'relationship',
      index: true,
      label: label('Produit', 'Product'),
      relationTo: 'products',
      required: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'authorName',
          type: 'text',
          access: adminField,
          admin: { width: '50%' },
          label: label('Nom affiché', 'Displayed name'),
          required: true,
        },
        {
          name: 'rating',
          type: 'number',
          admin: { step: 1, width: '50%' },
          label: label('Note (1 à 5)', 'Rating (1 to 5)'),
          max: 5,
          min: 1,
          required: true,
          validate: (value: unknown) =>
            (Number.isInteger(value) && (value as number) >= 1 && (value as number) <= 5) ||
            'La note va de 1 à 5. / The rating goes from 1 to 5.',
        },
      ],
    },
    {
      name: 'text',
      type: 'textarea',
      label: label('Avis', 'Review'),
      maxLength: 2000,
      required: true,
    },
    {
      name: 'photos',
      type: 'upload',
      hasMany: true,
      label: label('Photos', 'Photos'),
      maxRows: 4,
      relationTo: 'review-photos',
    },
    {
      name: 'status',
      type: 'select',
      access: adminField,
      admin: { position: 'sidebar' },
      defaultValue: 'pending',
      index: true,
      label: label('Statut', 'Status'),
      options: [
        { label: label('En attente', 'Pending'), value: 'pending' },
        { label: label('Approuvé', 'Approved'), value: 'approved' },
        { label: label('Refusé', 'Rejected'), value: 'rejected' },
      ],
      required: true,
    },
    {
      name: 'verifiedBuyer',
      type: 'checkbox',
      admin: {
        description: label(
          'Automatique : le client a une commande terminée avec ce produit.',
          'Automatic: the customer has a completed order with this product.',
        ),
        position: 'sidebar',
        readOnly: true,
      },
      defaultValue: false,
      label: label('Achat vérifié', 'Verified buyer'),
    },
    {
      name: 'customer',
      type: 'relationship',
      access: { ...adminField, read: adminOnlyFieldAccess },
      admin: { position: 'sidebar' },
      index: true,
      label: label('Client', 'Customer'),
      relationTo: 'users',
    },
    {
      name: 'helpfulCount',
      type: 'number',
      access: calculated,
      admin: { position: 'sidebar', readOnly: true },
      defaultValue: 0,
      label: label('Votes « utile »', 'Helpful votes'),
    },
    {
      name: 'notHelpfulCount',
      type: 'number',
      access: calculated,
      admin: { position: 'sidebar', readOnly: true },
      defaultValue: 0,
      label: label('Votes « pas utile »', 'Not helpful votes'),
    },
  ],
  hooks: {
    afterChange: [syncReviewAfterChange],
    afterDelete: [syncReviewAfterDelete],
    beforeDelete: [deleteRelated(['review-votes'], 'review')],
    beforeValidate: [prepareReview],
  },
  // One review per customer and product. Reviews without a customer account are not limited.
  indexes: [{ fields: ['customer', 'product'], unique: true }],
  labels: {
    plural: label('Avis', 'Reviews'),
    singular: label('Avis', 'Review'),
  },
}
