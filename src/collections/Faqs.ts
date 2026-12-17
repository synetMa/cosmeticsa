import type { CollectionConfig } from 'payload'

import { adminOnly } from '@/access/adminOnly'
import { richText } from '@/fields/richText'
import { label } from '@/lib/label'

export const Faqs: CollectionConfig = {
  slug: 'faqs',
  access: {
    create: adminOnly,
    delete: adminOnly,
    read: () => true,
    update: adminOnly,
  },
  admin: {
    defaultColumns: ['question', 'showOnAllProducts'],
    group: label('Contenu', 'Content'),
    useAsTitle: 'question',
  },
  fields: [
    {
      name: 'question',
      type: 'text',
      label: label('Question', 'Question'),
      localized: true,
      required: true,
    },
    richText({ name: 'answer', label: label('Réponse', 'Answer'), required: true }),
    {
      name: 'showOnAllProducts',
      type: 'checkbox',
      defaultValue: true,
      index: true,
      label: label('Afficher sur tous les produits', 'Show on every product'),
    },
    {
      name: 'products',
      type: 'relationship',
      admin: { condition: (data) => !data?.showOnAllProducts },
      hasMany: true,
      label: label('Produits concernés', 'Products'),
      relationTo: 'products',
    },
  ],
  labels: {
    plural: label('Questions fréquentes', 'FAQs'),
    singular: label('Question fréquente', 'FAQ'),
  },
  orderable: true,
}
