import type { CollectionConfig, RelationshipFieldSingleValidation } from 'payload'

import { adminOnly } from '@/access/adminOnly'
import { seoTab } from '@/fields/seoTab'
import { slugField } from '@/fields/slug'
import { revalidateNavigation } from '@/hooks/revalidateNavigation'
import { label } from '@/lib/label'

/** Refuses a parent that would put a category inside itself, directly or through its children. */
const validateParent: RelationshipFieldSingleValidation = async (value, { id, req }) => {
  if (!value || !id) return true

  let current: unknown = value
  const seen = new Set<string>()

  while (current) {
    const currentID = String(current)
    if (currentID === String(id)) {
      return 'Une catégorie ne peut pas être sa propre parente. / A category cannot be its own parent.'
    }
    if (seen.has(currentID)) break
    seen.add(currentID)

    const category = await req.payload.findByID({
      id: current as number,
      collection: 'categories',
      depth: 0,
      disableErrors: true,
      req,
      select: { parent: true },
    })
    current = category?.parent
  }

  return true
}

export const Categories: CollectionConfig = {
  slug: 'categories',
  access: {
    create: adminOnly,
    delete: adminOnly,
    read: () => true,
    update: adminOnly,
  },
  admin: {
    defaultColumns: ['title', 'parent', 'slug'],
    group: label('Catalogue', 'Catalog'),
    useAsTitle: 'title',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: label('Nom', 'Name'),
      localized: true,
      required: true,
    },
    {
      type: 'tabs',
      tabs: [
        {
          fields: [
            {
              name: 'image',
              type: 'upload',
              label: label('Image', 'Image'),
              relationTo: 'media',
            },
            {
              name: 'description',
              type: 'textarea',
              label: label('Description', 'Description'),
              localized: true,
            },
            {
              name: 'parent',
              type: 'relationship',
              admin: {
                description: label(
                  'Laissez vide pour une catégorie principale.',
                  'Leave empty for a main category.',
                ),
              },
              filterOptions: ({ id }) => (id ? { id: { not_equals: id } } : true),
              label: label('Catégorie parente', 'Parent category'),
              relationTo: 'categories',
              validate: validateParent as never,
            },
          ],
          label: label('Contenu', 'Content'),
        },
        seoTab(),
      ],
    },
    slugField(),
  ],
  labels: {
    plural: label('Catégories', 'Categories'),
    singular: label('Catégorie', 'Category'),
  },
  hooks: {
    afterChange: [revalidateNavigation],
    afterDelete: [revalidateNavigation],
  },
  orderable: true,
}
