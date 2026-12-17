import type { CollectionConfig } from 'payload'

import { adminOnly } from '@/access/adminOnly'
import { seoTab } from '@/fields/seoTab'
import { slugField } from '@/fields/slug'
import { keepBrandInUse } from '@/hooks/deleteRelated'
import { revalidateNavigation } from '@/hooks/revalidateNavigation'
import { label } from '@/lib/label'

export const Brands: CollectionConfig = {
  slug: 'brands',
  access: {
    create: adminOnly,
    delete: adminOnly,
    read: () => true,
    update: adminOnly,
  },
  admin: {
    defaultColumns: ['title', 'slug'],
    group: label('Catalogue', 'Catalog'),
    useAsTitle: 'title',
  },
  defaultSort: 'title',
  fields: [
    {
      name: 'title',
      type: 'text',
      label: label('Nom', 'Name'),
      required: true,
    },
    {
      type: 'tabs',
      tabs: [
        {
          fields: [
            {
              name: 'logo',
              type: 'upload',
              label: label('Logo', 'Logo'),
              relationTo: 'media',
            },
            {
              name: 'description',
              type: 'textarea',
              label: label('Description', 'Description'),
              localized: true,
            },
          ],
          label: label('Contenu', 'Content'),
        },
        seoTab(),
      ],
    },
    slugField(),
  ],
  hooks: {
    afterChange: [revalidateNavigation],
    afterDelete: [revalidateNavigation],
    beforeDelete: [keepBrandInUse],
  },
  labels: {
    plural: label('Marques', 'Brands'),
    singular: label('Marque', 'Brand'),
  },
}
