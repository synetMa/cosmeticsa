import type { Access, CollectionConfig, Where } from 'payload'

import path from 'path'

import { adminOnly } from '@/access/adminOnly'
import { adminOnlyFieldAccess } from '@/access/adminOnlyFieldAccess'
import { checkRole } from '@/access/utilities'
import { label } from '@/lib/label'

const readPhotos: Access = ({ req: { user } }) => {
  if (user && checkRole(['admin'], user)) return true

  const where: Where[] = [{ approved: { equals: true } }]
  if (user) where.push({ owner: { equals: user.id } })

  return { or: where }
}

/**
 * Photos sent by customers. They stay outside `public/` so that nobody can open a photo before
 * its review is approved. Images are re-encoded, which also removes location data.
 */
export const ReviewPhotos: CollectionConfig = {
  slug: 'review-photos',
  access: {
    create: ({ req }) => Boolean(req.user),
    delete: adminOnly,
    read: readPhotos,
    update: adminOnly,
  },
  admin: { group: label('Catalogue', 'Catalog') },
  fields: [
    {
      name: 'owner',
      type: 'relationship',
      access: { read: adminOnlyFieldAccess, update: adminOnlyFieldAccess },
      admin: { readOnly: true },
      index: true,
      label: label('Client', 'Customer'),
      relationTo: 'users',
    },
    {
      name: 'approved',
      type: 'checkbox',
      access: { create: () => false, update: () => false },
      admin: { readOnly: true },
      defaultValue: false,
      index: true,
      label: label('Visible', 'Visible'),
    },
  ],
  hooks: {
    beforeChange: [
      ({ data, operation, req }) =>
        operation === 'create' && req.user ? { ...data, owner: req.user.id } : data,
    ],
  },
  labels: {
    plural: label('Photos des avis', 'Review photos'),
    singular: label("Photo d'avis", 'Review photo'),
  },
  upload: {
    formatOptions: { format: 'webp', options: { quality: 80 } },
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    resizeOptions: { width: 1600, withoutEnlargement: true },
    staticDir: path.resolve(process.cwd(), 'storage/review-photos'),
  },
}
