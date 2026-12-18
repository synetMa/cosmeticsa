import { postgresAdapter } from '@payloadcms/db-postgres'
import {
  BoldFeature,
  EXPERIMENTAL_TableFeature,
  IndentFeature,
  ItalicFeature,
  LinkFeature,
  OrderedListFeature,
  UnderlineFeature,
  UnorderedListFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import { en } from '@payloadcms/translations/languages/en'
import { fr } from '@payloadcms/translations/languages/fr'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Brands } from '@/collections/Brands'
import { Categories } from '@/collections/Categories'
import { Faqs } from '@/collections/Faqs'
import { Media } from '@/collections/Media'
import { Pages } from '@/collections/Pages'
import { Posts } from '@/collections/Posts'
import { ReviewPhotos } from '@/collections/ReviewPhotos'
import { Reviews } from '@/collections/Reviews'
import { ReviewVotes } from '@/collections/ReviewVotes'
import { Badges, Concerns, SkinTypes, TrustIcons } from '@/collections/taxonomies'
import { Users } from '@/collections/Users'
import { localization } from '@/config/locales'
import { Subscribers } from '@/collections/Subscribers'
import { Announcement } from '@/globals/Announcement'
import { Delivery } from '@/globals/Delivery'
import { Footer } from '@/globals/Footer'
import { Home } from '@/globals/Home'
import { Listings } from '@/globals/Listings'
import { Header } from '@/globals/Header'
import { Newsletter } from '@/globals/Newsletter'
import { Social } from '@/globals/Social'
import { Store } from '@/globals/Store'
import { migrations } from '@/migrations'
import { getEmailAdapter } from '@/utilities/email'
import { plugins } from './plugins'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
  },
  collections: [
    Categories,
    Brands,
    Concerns,
    SkinTypes,
    Badges,
    TrustIcons,
    Reviews,
    ReviewVotes,
    ReviewPhotos,
    Pages,
    Posts,
    Faqs,
    Media,
    Users,
    Subscribers,
  ],
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
    },
    // The database only changes through the files in src/migrations, here and on the server.
    push: false,
    // On the server, new ones are applied when the site starts.
    prodMigrations: migrations,
  }),
  editor: lexicalEditor({
    features: () => {
      return [
        UnderlineFeature(),
        BoldFeature(),
        ItalicFeature(),
        OrderedListFeature(),
        UnorderedListFeature(),
        LinkFeature({
          enabledCollections: ['pages', 'posts', 'products', 'categories', 'brands'],
          fields: ({ defaultFields }) => {
            const defaultFieldsWithoutUrl = defaultFields.filter((field) => {
              if ('name' in field && field.name === 'url') return false
              return true
            })

            return [
              ...defaultFieldsWithoutUrl,
              {
                name: 'url',
                type: 'text',
                admin: {
                  condition: (_, siblingData) => siblingData?.linkType !== 'internal',
                },
                label: ({ t }) => t('fields:enterURL'),
                required: true,
              },
            ]
          },
        }),
        IndentFeature(),
        EXPERIMENTAL_TableFeature(),
      ]
    },
  }),
  email: getEmailAdapter(),
  endpoints: [],
  globals: [Store, Delivery, Home, Listings, Announcement, Header, Footer, Newsletter, Social],
  i18n: {
    fallbackLanguage: 'fr',
    supportedLanguages: { en, fr },
  },
  localization,
  plugins,
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  sharp,
})
