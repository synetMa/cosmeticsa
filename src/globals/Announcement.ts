import type { GlobalConfig } from 'payload'

import { adminOnly } from '@/access/adminOnly'
import { revalidateGlobal } from '@/hooks/revalidateGlobal'
import { label } from '@/lib/label'

export const Announcement: GlobalConfig = {
  slug: 'announcement',
  access: { read: () => true, update: adminOnly },
  admin: { group: label('Réglages', 'Settings') },
  fields: [
    {
      name: 'enabled',
      type: 'checkbox',
      defaultValue: false,
      label: label('Afficher le bandeau', 'Show the bar'),
    },
    {
      name: 'text',
      type: 'text',
      label: label('Message', 'Message'),
      localized: true,
    },
    {
      name: 'url',
      type: 'text',
      admin: { placeholder: '/shop' },
      label: label('Lien (facultatif)', 'Link (optional)'),
    },
  ],
  hooks: { afterChange: [revalidateGlobal] },
  label: label("Bandeau d'annonce", 'Announcement bar'),
}
