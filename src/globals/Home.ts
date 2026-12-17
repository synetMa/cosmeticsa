import type { GlobalConfig } from 'payload'

import { adminOnly } from '@/access/adminOnly'
import { revalidateGlobal } from '@/hooks/revalidateGlobal'
import { label } from '@/lib/label'

export const Home: GlobalConfig = {
  slug: 'home',
  access: { read: () => true, update: adminOnly },
  admin: { group: label('Réglages', 'Settings') },
  fields: [
    {
      name: 'hero',
      type: 'group',
      fields: [
        {
          name: 'eyebrow',
          type: 'text',
          label: label('Petit titre', 'Small heading'),
          localized: true,
        },
        { name: 'title', type: 'text', label: label('Titre', 'Title'), localized: true },
        { name: 'text', type: 'textarea', label: label('Texte', 'Text'), localized: true },
        {
          name: 'image',
          type: 'upload',
          admin: {
            description: label(
              'Photo large et plutôt sombre, avec le sujet à droite : le texte est blanc, à gauche.',
              'Wide, fairly dark photo with the subject on the right: the text is white, on the left.',
            ),
          },
          label: label('Image', 'Image'),
          relationTo: 'media',
        },
        {
          type: 'row',
          fields: [
            {
              name: 'buttonLabel',
              type: 'text',
              admin: { width: '50%' },
              label: label('Texte du bouton (facultatif)', 'Button label (optional)'),
              localized: true,
            },
            {
              name: 'buttonUrl',
              type: 'text',
              admin: { placeholder: '/shop', width: '50%' },
              label: label('Lien du bouton', 'Button link'),
            },
          ],
        },
      ],
      label: label('Bannière', 'Banner'),
    },
    {
      name: 'bestSellers',
      type: 'group',
      admin: {
        description: label(
          'Affiche les produits cochés « Mis en avant ».',
          'Shows the products ticked as "Featured".',
        ),
      },
      fields: [
        { name: 'title', type: 'text', label: label('Titre', 'Title'), localized: true },
        { name: 'text', type: 'textarea', label: label('Texte', 'Text'), localized: true },
      ],
      label: label('Meilleures ventes', 'Best sellers'),
    },
  ],
  hooks: { afterChange: [revalidateGlobal] },
  label: label("Page d'accueil", 'Home page'),
}
