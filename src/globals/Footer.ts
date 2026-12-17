import type { GlobalConfig } from 'payload'

import { adminOnly } from '@/access/adminOnly'
import { link } from '@/fields/link'
import { revalidateGlobal } from '@/hooks/revalidateGlobal'
import { label } from '@/lib/label'

export const Footer: GlobalConfig = {
  slug: 'footer',
  access: { read: () => true, update: adminOnly },
  admin: { group: label('Réglages', 'Settings') },
  fields: [
    {
      name: 'columns',
      type: 'array',
      fields: [
        {
          name: 'title',
          type: 'text',
          label: label('Titre', 'Title'),
          localized: true,
          required: true,
        },
        {
          name: 'links',
          type: 'array',
          fields: [link({ appearances: false })],
          label: label('Liens', 'Links'),
        },
      ],
      label: label('Colonnes', 'Columns'),
      maxRows: 4,
    },
    {
      name: 'legalText',
      type: 'text',
      admin: {
        description: label(
          "Affiché après l'année et le nom de la boutique.",
          'Shown after the year and the store name.',
        ),
      },
      label: label('Mention en bas de page', 'Bottom line'),
      localized: true,
    },
  ],
  hooks: { afterChange: [revalidateGlobal] },
  label: label('Pied de page', 'Footer'),
}
