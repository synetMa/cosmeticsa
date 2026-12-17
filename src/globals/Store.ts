import type { GlobalConfig } from 'payload'

import { adminOnly } from '@/access/adminOnly'
import { revalidateGlobal } from '@/hooks/revalidateGlobal'
import { label } from '@/lib/label'

export const Store: GlobalConfig = {
  slug: 'store',
  access: { read: () => true, update: adminOnly },
  admin: { group: label('Réglages', 'Settings') },
  fields: [
    {
      name: 'name',
      type: 'text',
      defaultValue: () => process.env.SITE_NAME || 'Cosmeticsa',
      label: label('Nom de la boutique', 'Store name'),
      required: true,
    },
    {
      name: 'logo',
      type: 'upload',
      admin: {
        description: label(
          'Facultatif. Sans logo, le nom de la boutique est affiché.',
          'Optional. Without a logo, the store name is shown.',
        ),
      },
      label: label('Logo (en-tête, fond blanc)', 'Logo (header, white background)'),
      relationTo: 'media',
    },
    {
      name: 'logoLight',
      type: 'upload',
      label: label(
        'Logo clair (pied de page, fond violet)',
        'Light logo (footer, purple background)',
      ),
      relationTo: 'media',
    },
    {
      name: 'deliveryNote',
      type: 'text',
      admin: {
        description: label(
          'Facultatif. Une phrase sous le bouton « Ajouter au panier », par exemple vos délais.',
          'Optional. One sentence under the Add to Cart button, such as your delivery times.',
        ),
      },
      label: label('Message de livraison', 'Delivery note'),
      localized: true,
    },
  ],
  hooks: { afterChange: [revalidateGlobal] },
  label: label('Boutique', 'Store'),
}
