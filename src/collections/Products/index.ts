import type { CollectionOverride } from '@payloadcms/plugin-ecommerce/types'
import type { DefaultDocumentIDType, Field, Where } from 'payload'

import { adminOnly } from '@/access/adminOnly'
import { publishedProducts } from '@/access/publishedCatalog'
import { priceField } from '@/fields/price'
import { purchaseFields } from '@/fields/purchase'
import { richText } from '@/fields/richText'
import { seoTab } from '@/fields/seoTab'
import { slugField } from '@/fields/slug'
import { deleteRelated } from '@/hooks/deleteRelated'
import { label } from '@/lib/label'
import { generatePreviewPath } from '@/utilities/generatePreviewPath'

import { calculateStats } from './hooks/calculateStats'

const hasSizes = (data: Record<string, unknown>) => Boolean(data?.enableVariants)

/** Set by hooks only: nobody can write these, in the admin or through the API. */
const calculated = { create: () => false, update: () => false }

const calculatedFields: Field[] = [
  {
    type: 'row',
    fields: [
      priceField({
        name: 'displayPrice',
        access: calculated,
        admin: { readOnly: true, width: '50%' },
        index: true,
        label: label('Prix affiché (le plus bas)', 'Displayed price (lowest)'),
      }),
      priceField({
        name: 'displayCompareAtPrice',
        access: calculated,
        admin: { readOnly: true, width: '50%' },
        label: label('Ancien prix affiché', 'Displayed old price'),
      }),
    ],
  },
  {
    type: 'row',
    fields: [
      {
        name: 'discountPercent',
        type: 'number',
        access: calculated,
        admin: { readOnly: true, width: '50%' },
        defaultValue: 0,
        label: label('Réduction (%)', 'Discount (%)'),
      },
      {
        name: 'averageRating',
        type: 'number',
        access: calculated,
        admin: { readOnly: true, width: '25%' },
        // 0 and not empty: PostgreSQL would list products without a rating first.
        defaultValue: 0,
        index: true,
        label: label('Note moyenne', 'Average rating'),
      },
      {
        name: 'reviewCount',
        type: 'number',
        access: calculated,
        admin: { readOnly: true, width: '25%' },
        defaultValue: 0,
        label: label("Nombre d'avis", 'Number of reviews'),
      },
    ],
  },
  {
    type: 'row',
    fields: [
      {
        name: 'onSale',
        type: 'checkbox',
        access: calculated,
        admin: { readOnly: true, width: '50%' },
        defaultValue: false,
        index: true,
        label: label('En promotion', 'On sale'),
      },
      {
        name: 'inStock',
        type: 'checkbox',
        access: calculated,
        admin: { readOnly: true, width: '50%' },
        defaultValue: false,
        index: true,
        label: label('En stock', 'In stock'),
      },
    ],
  },
]

export const ProductsCollection: CollectionOverride = ({ defaultCollection }) => ({
  ...defaultCollection,
  access: {
    ...defaultCollection.access,
    read: publishedProducts,
    readVersions: adminOnly,
  },
  admin: {
    ...defaultCollection?.admin,
    defaultColumns: ['title', 'brand', 'displayPrice', 'inStock', '_status'],
    group: label('Catalogue', 'Catalog'),
    livePreview: {
      url: ({ data, req }) =>
        generatePreviewPath({ slug: data?.slug, collection: 'products', req }),
    },
    preview: (data, { req }) =>
      generatePreviewPath({ slug: data?.slug as string, collection: 'products', req }),
    useAsTitle: 'title',
  },
  defaultPopulate: {
    ...defaultCollection?.defaultPopulate,
    averageRating: true,
    badge: true,
    brand: true,
    discountPercent: true,
    displayCompareAtPrice: true,
    displayPrice: true,
    enableVariants: true,
    gallery: true,
    inStock: true,
    inventory: true,
    meta: true,
    priceInMAD: true,
    reviewCount: true,
    slug: true,
    title: true,
    variantOptions: true,
    variants: true,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      label: label('Nom', 'Name'),
      localized: true,
      required: true,
    },
    {
      type: 'tabs',
      tabs: [
        {
          fields: [
            {
              name: 'shortDescription',
              type: 'textarea',
              admin: {
                description: label(
                  'Deux ou trois phrases, affichées sous le prix.',
                  'Two or three sentences, shown under the price.',
                ),
              },
              label: label('Description courte', 'Short description'),
              localized: true,
            },
            {
              name: 'gallery',
              type: 'array',
              admin: { initCollapsed: true },
              fields: [
                {
                  name: 'image',
                  type: 'upload',
                  label: label('Image', 'Image'),
                  relationTo: 'media',
                  required: true,
                },
                {
                  name: 'variantOption',
                  type: 'relationship',
                  admin: {
                    condition: (data) => hasSizes(data) && data?.variantTypes?.length > 0,
                    description: label(
                      'Facultatif : image affichée quand ce format est choisi.',
                      'Optional: image shown when this size is selected.',
                    ),
                  },
                  filterOptions: ({ data }): Where => {
                    const types = (data?.enableVariants && data?.variantTypes) || []
                    return {
                      variantType: {
                        in: types.map(
                          (item: { id: DefaultDocumentIDType } | DefaultDocumentIDType) =>
                            typeof item === 'object' ? item.id : item,
                        ),
                      },
                    }
                  },
                  label: label('Format', 'Size'),
                  relationTo: 'variantOptions',
                },
              ],
              label: label('Galerie', 'Gallery'),
              minRows: 1,
            },
            richText({ name: 'description', label: label('Détail', 'Detail') }),
            richText({ name: 'benefits', label: label('Bienfaits', 'Benefits') }),
            richText({ name: 'howToUse', label: label("Conseils d'utilisation", 'How to use') }),
            richText({ name: 'ingredients', label: label('Ingrédients', 'Ingredients') }),
          ],
          label: label('Présentation', 'Content'),
        },
        {
          fields: [
            {
              name: 'enableVariants',
              type: 'checkbox',
              admin: {
                description: label(
                  'Chaque format a son propre prix, son stock et sa référence.',
                  'Each size has its own price, stock and SKU.',
                ),
              },
              label: label('Ce produit existe en plusieurs formats', 'This product has sizes'),
            },
            ...purchaseFields((data) => !hasSizes(data)),
            // The plugin's own size pickers; its price and stock fields are replaced above.
            ...defaultCollection.fields.filter(
              (field) => 'name' in field && ['variantTypes', 'variants'].includes(field.name),
            ),
          ],
          label: label('Prix et stock', 'Price and stock'),
        },
        {
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'brand',
                  type: 'relationship',
                  admin: { width: '50%' },
                  index: true,
                  label: label('Marque', 'Brand'),
                  relationTo: 'brands',
                  required: true,
                },
                {
                  name: 'badge',
                  type: 'relationship',
                  admin: {
                    description: label(
                      'Le badge de réduction est automatique.',
                      'The discount badge is automatic.',
                    ),
                    width: '50%',
                  },
                  label: label('Badge', 'Badge'),
                  relationTo: 'badges',
                },
              ],
            },
            {
              name: 'categories',
              type: 'relationship',
              hasMany: true,
              label: label('Catégories', 'Categories'),
              relationTo: 'categories',
              required: true,
            },
            {
              name: 'concerns',
              type: 'relationship',
              hasMany: true,
              label: label('Besoins', 'Concerns'),
              relationTo: 'concerns',
            },
            {
              name: 'skinTypes',
              type: 'relationship',
              hasMany: true,
              label: label('Types de peau', 'Skin types'),
              relationTo: 'skin-types',
            },
            {
              name: 'trustIcons',
              type: 'relationship',
              hasMany: true,
              label: label('Pictogrammes', 'Trust icons'),
              maxRows: 4,
              relationTo: 'trust-icons',
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'featured',
                  type: 'checkbox',
                  admin: {
                    description: label(
                      'Affiché en premier dans la boutique et sur la page d’accueil.',
                      'Shown first in the shop and on the home page.',
                    ),
                    width: '50%',
                  },
                  defaultValue: false,
                  index: true,
                  label: label('Mis en avant', 'Featured'),
                },
                {
                  name: 'giftIdea',
                  type: 'checkbox',
                  admin: {
                    description: label('Pour le filtre « Cadeau ».', 'For the "Gift" filter.'),
                    width: '50%',
                  },
                  defaultValue: false,
                  index: true,
                  label: label('Idée cadeau', 'Gift idea'),
                },
              ],
            },
            {
              name: 'relatedProducts',
              type: 'relationship',
              filterOptions: ({ id }) => (id ? { id: { not_in: [id] } } : true),
              hasMany: true,
              label: label('Produits associés', 'Related products'),
              relationTo: 'products',
            },
          ],
          label: label('Classement', 'Organization'),
        },
        seoTab(),
        {
          description: label(
            'Calculé automatiquement à partir des prix, du stock et des avis approuvés.',
            'Calculated automatically from prices, stock and approved reviews.',
          ),
          fields: calculatedFields,
          label: label('Calculs', 'Calculated'),
        },
      ],
    },
    slugField(),
  ],
  hooks: {
    ...defaultCollection.hooks,
    beforeChange: [...(defaultCollection.hooks?.beforeChange ?? []), calculateStats],
    beforeDelete: [
      ...(defaultCollection.hooks?.beforeDelete ?? []),
      deleteRelated(['variants', 'reviews'], 'product'),
    ],
  },
})
