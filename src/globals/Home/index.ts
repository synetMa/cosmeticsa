import type { GlobalConfig } from 'payload'

import { adminOnly } from '@/access/adminOnly'
import { revalidateGlobal } from '@/hooks/revalidateGlobal'
import { label } from '@/lib/label'

import { buttonFields, homeSections } from './sections'

export const Home: GlobalConfig = {
  slug: 'home',
  access: { read: () => true, update: adminOnly },
  admin: { group: label('Réglages', 'Settings') },
  fields: [
    {
      name: 'slides',
      type: 'array',
      admin: {
        components: { RowLabel: '@/components/admin/SlideLabel#SlideLabel' },
        initCollapsed: true,
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'image',
              type: 'upload',
              admin: {
                description: label(
                  'Photo large et plutôt sombre, avec le sujet à droite : le texte est blanc, à gauche. Idéal : 2400 × 880.',
                  'Wide, fairly dark photo with the subject on the right: the text is white, on the left. Ideal: 2400 × 880.',
                ),
                width: '50%',
              },
              label: label('Photo pour ordinateur', 'Photo for computers'),
              relationTo: 'media',
              required: true,
            },
            {
              name: 'imageMobile',
              type: 'upload',
              admin: {
                description: label(
                  'Photo haute, avec le sujet en bas : le texte est en haut. Idéal : 1125 × 2000. Sans elle, la photo large est recadrée.',
                  'Tall photo with the subject at the bottom: the text is at the top. Ideal: 1125 × 2000. Without it, the wide photo is cropped.',
                ),
                width: '50%',
              },
              label: label('Photo pour téléphone', 'Photo for phones'),
              relationTo: 'media',
            },
          ],
        },
        {
          name: 'title',
          type: 'text',
          label: label('Titre', 'Title'),
          localized: true,
          required: true,
        },
        {
          name: 'eyebrow',
          type: 'text',
          label: label('Petit titre', 'Small heading'),
          localized: true,
        },
        { name: 'text', type: 'textarea', label: label('Texte', 'Text'), localized: true },
        buttonFields(),
      ],
      label: label('Diaporama', 'Slider'),
      labels: { plural: label('Diapositives', 'Slides'), singular: label('Diapositive', 'Slide') },
      maxRows: 6,
    },
    {
      name: 'slideSeconds',
      type: 'number',
      admin: {
        description: label(
          'Durée de chaque diapositive, en secondes. 0 pour ne pas défiler tout seul.',
          'How long each slide stays, in seconds. 0 to stop it moving by itself.',
        ),
      },
      defaultValue: 6,
      label: label('Durée', 'Duration'),
      max: 30,
      min: 0,
    },
    {
      name: 'sections',
      type: 'blocks',
      admin: {
        description: label(
          'Glissez les sections pour changer leur ordre. La newsletter et la galerie viennent toujours après.',
          'Drag the sections to change their order. The newsletter and the gallery always come after them.',
        ),
        initCollapsed: true,
      },
      blocks: homeSections,
      label: label('Sections', 'Sections'),
    },
  ],
  hooks: { afterChange: [revalidateGlobal] },
  label: label("Page d'accueil", 'Home page'),
}
