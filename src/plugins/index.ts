import { formBuilderPlugin } from '@payloadcms/plugin-form-builder'
import { seoPlugin } from '@payloadcms/plugin-seo'
import type { Plugin } from 'payload'
import { GenerateTitle, GenerateURL } from '@payloadcms/plugin-seo/types'
import { FixedToolbarFeature, HeadingFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { ecommercePlugin } from '@payloadcms/plugin-ecommerce'

import { getServerSideURL } from '@/utilities/getURL'
import { ProductsCollection } from '@/collections/Products'
import { translatableLabel, variantsCollectionOverride } from '@/collections/Products/variants'
import { addressFields } from '@/collections/addresses'
import { currenciesConfig } from '@/config/currencies'
import { cartsCollectionOverride } from '@/collections/carts'
import { ordersCollectionOverride } from '@/collections/Orders'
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
    addresses: { addressFields },
    currencies: currenciesConfig,
    customers: {
      slug: 'users',
    },
    carts: { allowGuestCarts: true, cartsCollectionOverride },
    orders: { ordersCollectionOverride },
    // Cash on delivery: orders are placed by src/lib/orders/placeOrder.ts, without online payment.
    payments: { paymentMethods: [] },
    transactions: {
      transactionsCollectionOverride: ({ defaultCollection }) => ({
        ...defaultCollection,
        admin: { ...defaultCollection.admin, hidden: true },
      }),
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
