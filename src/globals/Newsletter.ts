import type { GlobalConfig } from 'payload'

import { adminOnly } from '@/access/adminOnly'
import { revalidateGlobal } from '@/hooks/revalidateGlobal'
import { label } from '@/lib/label'

export const Newsletter: GlobalConfig = {
  slug: 'newsletter',
  access: { read: () => true, update: adminOnly },
  admin: { group: label('Réglages', 'Settings') },
  fields: [
    {
      name: 'enabled',
      type: 'checkbox',
      defaultValue: false,
      label: label('Afficher la section', 'Show the section'),
    },
    {
      name: 'eyebrow',
      type: 'text',
      label: label('Petit titre', 'Small heading'),
      localized: true,
    },
    { name: 'title', type: 'text', label: label('Titre', 'Title'), localized: true },
    { name: 'text', type: 'textarea', label: label('Texte', 'Text'), localized: true },
    {
      name: 'placeholder',
      type: 'text',
      label: label("Texte d'aide du champ e-mail", 'Email field hint'),
      localized: true,
    },
    {
      name: 'buttonLabel',
      type: 'text',
      label: label('Texte du bouton', 'Button label'),
      localized: true,
    },
    { name: 'image', type: 'upload', label: label('Image', 'Image'), relationTo: 'media' },
  ],
  hooks: { afterChange: [revalidateGlobal] },
  label: label('Newsletter', 'Newsletter'),
}
