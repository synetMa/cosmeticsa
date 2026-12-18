import type { Block, Field } from 'payload'

import { label } from '@/lib/label'

const title: Field = {
  name: 'title',
  type: 'text',
  label: label('Titre', 'Title'),
  localized: true,
  required: true,
}

const text: Field = {
  name: 'text',
  type: 'textarea',
  admin: {
    description: label(
      'Laissez une ligne vide entre deux paragraphes.',
      'Leave an empty line between two paragraphs.',
    ),
  },
  label: label('Texte', 'Text'),
  localized: true,
}

const button = (name: string, fr: string, en: string): Field => ({
  name,
  type: 'group',
  admin: { hideGutter: true },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'label',
          type: 'text',
          admin: { width: '50%' },
          label: label('Texte du bouton', 'Button label'),
          localized: true,
        },
        {
          name: 'url',
          type: 'text',
          admin: { placeholder: '/shop', width: '50%' },
          label: label('Lien', 'Link'),
        },
      ],
    },
  ],
  label: label(fr, en),
})

const image = (fr: string, en: string): Field => ({
  name: 'image',
  type: 'upload',
  admin: { description: label(fr, en) },
  label: label('Photo', 'Photo'),
  relationTo: 'media',
  required: true,
})

export const PageOpening: Block = {
  slug: 'pageOpening',
  fields: [
    title,
    text,
    image(
      'Photo large et sombre, avec le sujet à droite : le texte est blanc, à gauche. Idéal : 2400 × 1030.',
      'Wide, dark photo with the subject on the right: the text is white, on the left. Ideal: 2400 × 1030.',
    ),
  ],
  interfaceName: 'PageOpeningBlock',
  labels: {
    plural: label('Ouvertures avec photo', 'Photo openings'),
    singular: label('Ouverture avec photo', 'Photo opening'),
  },
}

export const PhotoText: Block = {
  slug: 'photoText',
  fields: [
    title,
    text,
    {
      name: 'signature',
      type: 'text',
      label: label('Signature (facultatif)', 'Signature (optional)'),
      localized: true,
    },
    image(
      'Photo verticale pour « Encadrée » : 1200 × 1500. Photo carrée pour « Jusqu’au bord » : 1500 × 1500.',
      'Portrait photo for "Framed": 1200 × 1500. Square photo for "To the edge": 1500 × 1500.',
    ),
    {
      type: 'row',
      fields: [
        {
          name: 'imageSide',
          type: 'select',
          admin: { width: '50%' },
          defaultValue: 'start',
          label: label('Place de la photo sur ordinateur', 'Photo position on computers'),
          options: [
            { label: label('À gauche', 'Left'), value: 'start' },
            { label: label('À droite', 'Right'), value: 'end' },
          ],
          required: true,
        },
        {
          name: 'imageStyle',
          type: 'select',
          admin: { width: '50%' },
          defaultValue: 'framed',
          label: label('Taille de la photo', 'Photo size'),
          options: [
            { label: label('Encadrée', 'Framed'), value: 'framed' },
            {
              label: label('Jusqu’au bord de l’écran', 'To the edge of the screen'),
              value: 'edge',
            },
          ],
          required: true,
        },
      ],
    },
  ],
  interfaceName: 'PhotoTextBlock',
  labels: {
    plural: label('Photos et textes', 'Photos with text'),
    singular: label('Photo et texte', 'Photo with text'),
  },
}

export const OrderSteps: Block = {
  slug: 'orderSteps',
  fields: [
    { ...title, defaultValue: 'Vous payez quand le colis est entre vos mains' } as Field,
    {
      ...text,
      defaultValue:
        'Pas de carte bancaire, pas de compte à créer. Voici ce qui se passe après votre commande.',
    } as Field,
    {
      name: 'slipTitle',
      type: 'text',
      defaultValue: 'Votre commande',
      label: label('Titre du bon de commande', 'Order slip title'),
      localized: true,
      required: true,
    },
    {
      name: 'steps',
      type: 'array',
      defaultValue: [
        { text: 'Nom, téléphone et adresse suffisent.', title: 'Vous commandez' },
        {
          text: 'Nous confirmons ensemble les produits et l’adresse.',
          title: 'Nous vous appelons',
        },
        {
          text: 'Sous 24h ouvrées. Comptez 24h à 48h à Casablanca, 48h à 72h dans les autres villes.',
          title: 'Nous expédions',
        },
        { text: 'En espèces, au livreur.', title: 'Vous recevez, puis vous payez' },
      ],
      fields: [
        title,
        { name: 'text', type: 'text', label: label('Texte', 'Text'), localized: true },
      ],
      label: label('Étapes', 'Steps'),
      labels: { plural: label('Étapes', 'Steps'), singular: label('Étape', 'Step') },
      maxRows: 6,
      minRows: 1,
      required: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'totalLabel',
          type: 'text',
          admin: { width: '50%' },
          defaultValue: 'À payer en ligne',
          label: label('Dernière ligne', 'Last line'),
          localized: true,
        },
        {
          name: 'totalValue',
          type: 'text',
          admin: { width: '50%' },
          defaultValue: '0 DH',
          label: label('Montant affiché', 'Amount shown'),
          localized: true,
        },
      ],
    },
  ],
  interfaceName: 'OrderStepsBlock',
  labels: {
    plural: label('Étapes d’une commande', 'Order steps'),
    singular: label('Étapes d’une commande', 'Order steps'),
  },
}

export const ContactDetails: Block = {
  slug: 'contactDetails',
  fields: [
    title,
    text,
    button('button', 'Bouton principal (facultatif)', 'Main button (optional)'),
    button('secondButton', 'Deuxième bouton (facultatif)', 'Second button (optional)'),
    {
      name: 'details',
      type: 'array',
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'label',
              type: 'text',
              admin: { placeholder: 'Téléphone', width: '33%' },
              label: label('Nom', 'Name'),
              localized: true,
              required: true,
            },
            {
              name: 'value',
              type: 'text',
              admin: { width: '33%' },
              label: label('Information', 'Detail'),
              localized: true,
              required: true,
            },
            {
              name: 'url',
              type: 'text',
              admin: { placeholder: 'tel:+2126… / mailto:…', width: '33%' },
              label: label('Lien (facultatif)', 'Link (optional)'),
            },
          ],
        },
      ],
      label: label('Coordonnées', 'Contact details'),
      labels: { plural: label('Lignes', 'Rows'), singular: label('Ligne', 'Row') },
      maxRows: 6,
    },
  ],
  interfaceName: 'ContactDetailsBlock',
  labels: {
    plural: label('Contacts', 'Contact sections'),
    singular: label('Contact', 'Contact section'),
  },
}
