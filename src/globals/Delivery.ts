import type { GlobalConfig } from 'payload'

import { adminOnly } from '@/access/adminOnly'
import { priceField } from '@/fields/price'
import { revalidateGlobal } from '@/hooks/revalidateGlobal'
import { label } from '@/lib/label'

export const Delivery: GlobalConfig = {
  slug: 'delivery',
  // Only the server reads it: it also holds the address that receives new orders.
  access: { read: adminOnly, update: adminOnly },
  admin: { group: label('Réglages', 'Settings') },
  fields: [
    {
      type: 'row',
      fields: [
        priceField({
          name: 'fee',
          admin: {
            description: label(
              'Le même prix partout au Maroc.',
              'The same price everywhere in Morocco.',
            ),
            width: '50%',
          },
          label: label('Frais de livraison', 'Delivery fee'),
        }),
        priceField({
          name: 'freeFrom',
          admin: {
            description: label(
              'Montant du panier. Laissez vide pour ne jamais offrir la livraison.',
              'Cart amount. Leave empty to never offer free delivery.',
            ),
            width: '50%',
          },
          label: label('Livraison gratuite à partir de', 'Free delivery from'),
        }),
      ],
    },
    {
      name: 'notificationEmail',
      type: 'email',
      admin: {
        description: label(
          'Facultatif. Reçoit un e-mail à chaque commande, une fois l’envoi d’e-mails configuré sur le serveur.',
          'Optional. Gets an email for each order, once email sending is set up on the server.',
        ),
      },
      label: label('E-mail pour les nouvelles commandes', 'Email for new orders'),
    },
  ],
  hooks: { afterChange: [revalidateGlobal] },
  label: label('Livraison et commandes', 'Delivery and orders'),
}
