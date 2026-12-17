import { formBuilderPlugin } from '@payloadcms/plugin-form-builder'
import { seoPlugin } from '@payloadcms/plugin-seo'
import type { Field, Plugin } from 'payload'
import { GenerateTitle, GenerateURL } from '@payloadcms/plugin-seo/types'
import { FixedToolbarFeature, HeadingFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { ecommercePlugin } from '@payloadcms/plugin-ecommerce'

import { stripeAdapter } from '@payloadcms/plugin-ecommerce/payments/stripe'

import { getServerSideURL } from '@/utilities/getURL'
import { ProductsCollection } from '@/collections/Products'
import { translatableLabel, variantsCollectionOverride } from '@/collections/Products/variants'
import { supportedCountries } from '@/config/countries'
import { currenciesConfig } from '@/config/currencies'
import { syncVerifiedReviews, syncVerifiedReviewsAfterDelete } from '@/hooks/syncVerifiedReviews'
import { label } from '@/lib/label'
import { type CollectionWithPage, collectionPaths, getDocumentPath } from '@/lib/paths'
import { adminOrPublishedStatus } from '@/access/adminOrPublishedStatus'
import { adminOnlyFieldAccess } from '@/access/adminOnlyFieldAccess'
import { customerOnlyFieldAccess } from '@/access/customerOnlyFieldAccess'
import { isAdmin } from '@/access/isAdmin'
import { isDocumentOwner } from '@/access/isDocumentOwner'

const generateTitle: GenerateTitle = async ({ doc, req }) => {
  const store = await req.payload.findGlobal({ slug: 'store', req })
  return [doc?.title, store.name].filter(Boolean).join(' | ')
}

const generateURL: GenerateURL = ({ collectionConfig, doc }) => {
  const slug = collectionConfig?.slug
  if (!slug || !(slug in collectionPaths)) return getServerSideURL()

  return `${getServerSideURL()}${getDocumentPath(slug as CollectionWithPage, doc?.slug)}`
}

export const plugins: Plugin[] = [
  seoPlugin({
    generateTitle,
    generateURL,
  }),
  formBuilderPlugin({
    fields: {
      payment: false,
    },
    formSubmissionOverrides: {
      access: {
        delete: isAdmin,
        read: isAdmin,
        update: isAdmin,
      },
      admin: {
        group: label('Contenu', 'Content'),
      },
    },
    formOverrides: {
      access: {
        delete: isAdmin,
        read: isAdmin,
        update: isAdmin,
        create: isAdmin,
      },
      admin: {
        group: label('Contenu', 'Content'),
      },
      fields: ({ defaultFields }) => {
        return defaultFields.map((field) => {
          if ('name' in field && field.name === 'confirmationMessage') {
            return {
              ...field,
              editor: lexicalEditor({
                features: ({ rootFeatures }) => {
                  return [
                    ...rootFeatures,
                    FixedToolbarFeature(),
                    HeadingFeature({ enabledHeadingSizes: ['h1', 'h2', 'h3', 'h4'] }),
                  ]
                },
              }),
            }
          }
          return field
        })
      },
    },
  }),
  ecommercePlugin({
    access: {
      adminOnlyFieldAccess,
      adminOrPublishedStatus,
      customerOnlyFieldAccess,
      isAdmin,
      isDocumentOwner,
    },
    addresses: {
      // Only the saved address needs a phone here; checkout checks its own form.
      addressesCollectionOverride: ({ defaultCollection }) => ({
        ...defaultCollection,
        fields: defaultCollection.fields.map((field): Field =>
          'name' in field && field.type === 'text' && field.name === 'phone'
            ? { ...field, required: true }
            : field,
        ),
      }),
      supportedCountries,
    },
    currencies: currenciesConfig,
    customers: {
      slug: 'users',
    },
    orders: {
      ordersCollectionOverride: ({ defaultCollection }) => ({
        ...defaultCollection,
        hooks: {
          ...defaultCollection.hooks,
          afterChange: [...(defaultCollection.hooks?.afterChange ?? []), syncVerifiedReviews],
          afterDelete: [
            ...(defaultCollection.hooks?.afterDelete ?? []),
            syncVerifiedReviewsAfterDelete,
          ],
        },
        fields: [
          ...defaultCollection.fields,
          {
            name: 'customerPhone',
            type: 'text',
            admin: {
              description: label(
                'Pour confirmer la commande. Les clients sans compte ont toujours un téléphone.',
                'To confirm the order. Customers without an account always give a phone number.',
              ),
              position: 'sidebar',
            },
            index: true,
            label: label('Téléphone', 'Phone'),
            required: true,
          },
          {
            name: 'accessToken',
            type: 'text',
            unique: true,
            index: true,
            admin: {
              position: 'sidebar',
              readOnly: true,
            },
            hooks: {
              beforeValidate: [
                ({ value, operation }) => {
                  if (operation === 'create' || !value) {
                    return crypto.randomUUID()
                  }
                  return value
                },
              ],
            },
          },
        ],
      }),
    },
    payments: {
      paymentMethods: [
        stripeAdapter({
          secretKey: process.env.STRIPE_SECRET_KEY!,
          publishableKey: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!,
          webhookSecret: process.env.STRIPE_WEBHOOKS_SIGNING_SECRET!,
        }),
      ],
    },
    products: {
      productsCollectionOverride: ProductsCollection,
      variants: {
        variantOptionsCollectionOverride: translatableLabel,
        variantsCollectionOverride,
        variantTypesCollectionOverride: translatableLabel,
      },
    },
  }),
]
