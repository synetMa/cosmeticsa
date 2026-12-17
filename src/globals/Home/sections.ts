import type { Block, Field } from 'payload'

import { iconOptions } from '@/fields/icon'
import { label } from '@/lib/label'

/** Optional button: shown when both its text and its link are filled in. */
export const buttonFields = (): Field => ({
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
})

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
  label: label('Texte', 'Text'),
  localized: true,
}

const section = (
  slug: string,
  interfaceName: string,
  name: [fr: string, en: string],
  fields: Field[],
): Block => ({
  slug,
  fields,
  interfaceName,
  labels: { plural: label(...name), singular: label(...name) },
})

/** Sections the store can add to its home page, in any order. */
export const homeSections: Block[] = [
  section(
    'homeBenefits',
    'HomeBenefits',
    ['Avantages', 'Benefits'],
    [
      {
        name: 'items',
        type: 'array',
        fields: [
          {
            type: 'row',
            fields: [
              {
                name: 'icon',
                type: 'select',
                admin: { width: '30%' },
                defaultValue: 'check',
                label: label('Icône', 'Icon'),
                options: iconOptions,
                required: true,
              },
              { ...title, admin: { width: '70%' } } as Field,
            ],
          },
          { name: 'text', type: 'text', label: label('Texte', 'Text'), localized: true },
        ],
        label: label('Avantages', 'Benefits'),
        maxRows: 4,
        minRows: 2,
        required: true,
      },
    ],
  ),
  section('homeCategories', 'HomeCategories', ['Catégories', 'Categories'], [title, text]),
  section(
    'homeProducts',
    'HomeProducts',
    ['Produits', 'Products'],
    [
      title,
      text,
      {
        type: 'row',
        fields: [
          {
            name: 'source',
            type: 'select',
            admin: { width: '50%' },
            defaultValue: 'featured',
            label: label('Produits à afficher', 'Products to show'),
            options: [
              { label: label('Mis en avant', 'Featured'), value: 'featured' },
              { label: label('Nouveautés', 'Newest'), value: 'newest' },
              { label: label('En promotion', 'On sale'), value: 'sale' },
            ],
            required: true,
          },
          {
            name: 'layout',
            type: 'select',
            admin: { width: '50%' },
            defaultValue: 'row',
            label: label('Présentation', 'Layout'),
            options: [
              { label: label('Une ligne qui défile', 'One scrolling row'), value: 'row' },
              { label: label('Grille avec les filtres', 'Grid with the filters'), value: 'grid' },
            ],
            required: true,
          },
        ],
      },
    ],
  ),
  section('homeConcerns', 'HomeConcerns', ['Besoins de la peau', 'Skin concerns'], [title, text]),
  section(
    'homeBanner',
    'HomeBanner',
    ['Bannière', 'Banner'],
    [
      {
        name: 'image',
        type: 'upload',
        label: label('Image', 'Image'),
        relationTo: 'media',
        required: true,
      },
      title,
      text,
      buttonFields(),
    ],
  ),
  section(
    'homeReviews',
    'HomeReviews',
    ['Avis des clients', 'Customer reviews'],
    [
      {
        ...title,
        admin: {
          description: label(
            'La note et les avis viennent tout seuls des avis approuvés.',
            'The rating and the reviews come from the approved reviews by themselves.',
          ),
        },
      } as Field,
    ],
  ),
  section('homeBrands', 'HomeBrands', ['Marques', 'Brands'], [title]),
  section(
    'homeFaq',
    'HomeFaq',
    ['Questions fréquentes', 'FAQ'],
    [
      {
        ...title,
        admin: {
          description: label(
            'Affiche les questions cochées « Afficher sur tous les produits ».',
            'Shows the questions ticked "Show on every product".',
          ),
        },
      } as Field,
    ],
  ),
]
