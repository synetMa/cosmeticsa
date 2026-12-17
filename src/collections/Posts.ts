import type { CollectionConfig } from 'payload'

import { adminOnly } from '@/access/adminOnly'
import { adminOrPublishedStatus } from '@/access/adminOrPublishedStatus'
import { richText } from '@/fields/richText'
import { seoTab } from '@/fields/seoTab'
import { slugField } from '@/fields/slug'
import { populatePublishedAt } from '@/hooks/populatePublishedAt'
import { revalidateNavigation } from '@/hooks/revalidateNavigation'
import { label } from '@/lib/label'
import { generatePreviewPath } from '@/utilities/generatePreviewPath'

export const Posts: CollectionConfig = {
  slug: 'posts',
  access: {
    create: adminOnly,
    delete: adminOnly,
    read: adminOrPublishedStatus,
    readVersions: adminOnly,
    update: adminOnly,
  },
  admin: {
    defaultColumns: ['title', 'publishedAt', '_status'],
    group: label('Contenu', 'Content'),
    livePreview: {
      url: ({ data, req }) => generatePreviewPath({ slug: data?.slug, collection: 'posts', req }),
    },
    preview: (data, { req }) =>
      generatePreviewPath({ slug: data?.slug as string, collection: 'posts', req }),
    useAsTitle: 'title',
  },
  defaultSort: '-publishedAt',
  fields: [
    {
      name: 'title',
      type: 'text',
      label: label('Titre', 'Title'),
      localized: true,
      required: true,
    },
    {
      type: 'tabs',
      tabs: [
        {
          fields: [
            {
              name: 'coverImage',
              type: 'upload',
              label: label('Image de couverture', 'Cover image'),
              relationTo: 'media',
            },
            {
              name: 'excerpt',
              type: 'textarea',
              label: label('Résumé', 'Excerpt'),
              localized: true,
            },
            richText({ name: 'content', label: label('Article', 'Content'), required: true }),
            {
              name: 'relatedProducts',
              type: 'relationship',
              hasMany: true,
              label: label('Produits cités', 'Related products'),
              relationTo: 'products',
            },
          ],
          label: label('Contenu', 'Content'),
        },
        seoTab(),
      ],
    },
    {
      name: 'publishedAt',
      type: 'date',
      admin: { position: 'sidebar' },
      index: true,
      label: label('Date de publication', 'Publication date'),
    },
    {
      name: 'author',
      type: 'text',
      admin: { position: 'sidebar' },
      label: label('Auteur', 'Author'),
    },
    slugField(),
  ],
  hooks: {
    afterChange: [revalidateNavigation],
    afterDelete: [revalidateNavigation],
    beforeChange: [populatePublishedAt],
  },
  labels: {
    plural: label('Articles', 'Blog posts'),
    singular: label('Article', 'Blog post'),
  },
  versions: { drafts: { autosave: true }, maxPerDoc: 50 },
}
