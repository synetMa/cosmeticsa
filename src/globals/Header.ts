import type { GlobalConfig } from 'payload'

import { adminOnly } from '@/access/adminOnly'
import { link } from '@/fields/link'
import { revalidateGlobal } from '@/hooks/revalidateGlobal'
import { label } from '@/lib/label'

export const Header: GlobalConfig = {
  slug: 'header',
  access: { read: () => true, update: adminOnly },
  admin: { group: label('Réglages', 'Settings') },
  fields: [
    {
      name: 'navItems',
      type: 'array',
      fields: [
        link({ appearances: false }),
        {
          name: 'submenu',
          type: 'select',
          admin: {
            description: label(
              'Les listes de catégories et de marques se mettent à jour toutes seules.',
              'Category and brand lists update themselves.',
            ),
          },
          defaultValue: 'none',
          label: label('Sous-menu', 'Submenu'),
          options: [
            { label: label('Aucun', 'None'), value: 'none' },
            { label: label('Toutes les catégories', 'All categories'), value: 'categories' },
            { label: label('Toutes les marques', 'All brands'), value: 'brands' },
            { label: label('Liens choisis', 'Chosen links'), value: 'custom' },
          ],
          required: true,
        },
        {
          name: 'children',
          type: 'array',
          admin: { condition: (_, siblingData) => siblingData?.submenu === 'custom' },
          fields: [link({ appearances: false })],
          label: label('Liens du sous-menu', 'Submenu links'),
        },
      ],
      label: label('Menu', 'Menu'),
      maxRows: 8,
    },
  ],
  hooks: { afterChange: [revalidateGlobal] },
  label: label('En-tête', 'Header'),
}
