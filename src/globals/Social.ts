import type { GlobalConfig, TextFieldSingleValidation } from 'payload'

import { adminOnly } from '@/access/adminOnly'
import { revalidateGlobal } from '@/hooks/revalidateGlobal'
import { label } from '@/lib/label'

const validateUrl: TextFieldSingleValidation = (value) =>
  !value ||
  /^https:\/\/\S+$/.test(value) ||
  'Le lien doit commencer par https:// / The link must start with https://'

export const Social: GlobalConfig = {
  slug: 'social',
  access: { read: () => true, update: adminOnly },
  admin: { group: label('Réglages', 'Settings') },
  fields: [
    {
      name: 'profiles',
      type: 'array',
      fields: [
        {
          name: 'platform',
          type: 'select',
          label: label('Réseau', 'Network'),
          options: [
            { label: 'Instagram', value: 'instagram' },
            { label: 'Facebook', value: 'facebook' },
            { label: 'TikTok', value: 'tiktok' },
            { label: 'YouTube', value: 'youtube' },
            { label: 'WhatsApp', value: 'whatsapp' },
            { label: 'X', value: 'x' },
            { label: 'LinkedIn', value: 'linkedin' },
          ],
          required: true,
        },
        {
          name: 'url',
          type: 'text',
          label: label('Lien', 'Link'),
          required: true,
          validate: validateUrl,
        },
      ],
      label: label('Profils', 'Profiles'),
    },
    {
      name: 'handle',
      type: 'text',
      admin: { placeholder: '@nom' },
      label: label('Nom affiché à côté de la galerie', 'Name shown beside the gallery'),
    },
    {
      name: 'gallery',
      type: 'array',
      fields: [
        {
          name: 'image',
          type: 'upload',
          label: label('Image', 'Image'),
          relationTo: 'media',
          required: true,
        },
        { name: 'url', type: 'text', label: label('Lien', 'Link'), validate: validateUrl },
      ],
      label: label('Galerie', 'Gallery'),
    },
  ],
  hooks: { afterChange: [revalidateGlobal] },
  label: label('Réseaux sociaux', 'Social links'),
}
