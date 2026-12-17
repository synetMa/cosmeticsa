import type { CollectionConfig, Field } from 'payload'

import { adminOnly } from '@/access/adminOnly'
import { slugField } from '@/fields/slug'
import { revalidateNavigation } from '@/hooks/revalidateNavigation'
import { label } from '@/lib/label'

const access: CollectionConfig['access'] = {
  create: adminOnly,
  delete: adminOnly,
  read: () => true,
  update: adminOnly,
}

const name = (required = true): Field => ({
  name: 'title',
  type: 'text',
  label: label('Nom', 'Name'),
  localized: true,
  required,
})

/** Skin concerns, such as dryness. Each one is a shop filter. */
export const Concerns: CollectionConfig = {
  slug: 'concerns',
  access,
  admin: { group: label('Catalogue', 'Catalog'), useAsTitle: 'title' },
  fields: [name(), slugField()],
  hooks: { afterChange: [revalidateNavigation], afterDelete: [revalidateNavigation] },
  labels: {
    plural: label('Besoins', 'Concerns'),
    singular: label('Besoin', 'Concern'),
  },
  orderable: true,
}

/** Skin types. Each one is a shop filter. */
export const SkinTypes: CollectionConfig = {
  slug: 'skin-types',
  access,
  admin: { group: label('Catalogue', 'Catalog'), useAsTitle: 'title' },
  fields: [name(), slugField()],
  hooks: { afterChange: [revalidateNavigation], afterDelete: [revalidateNavigation] },
  labels: {
    plural: label('Types de peau', 'Skin types'),
    singular: label('Type de peau', 'Skin type'),
  },
  orderable: true,
}

/** Short pill shown on product images, such as "Nouveau". Discounts are calculated separately. */
export const Badges: CollectionConfig = {
  slug: 'badges',
  access,
  admin: { group: label('Catalogue', 'Catalog'), useAsTitle: 'title' },
  fields: [name()],
  labels: {
    plural: label('Badges', 'Badges'),
    singular: label('Badge', 'Badge'),
  },
}

/** Icon with a short text, shown under the Add to Cart button. */
export const TrustIcons: CollectionConfig = {
  slug: 'trust-icons',
  access,
  admin: { group: label('Catalogue', 'Catalog'), useAsTitle: 'title' },
  fields: [
    name(),
    {
      name: 'icon',
      type: 'select',
      defaultValue: 'check',
      label: label('Icône', 'Icon'),
      options: [
        { label: label('Coche', 'Check'), value: 'check' },
        { label: label('Fiole', 'Flask'), value: 'flask' },
        { label: label('Médecin', 'Doctor'), value: 'doctor' },
        { label: label('Feuille', 'Leaf'), value: 'leaf' },
        { label: label('Recyclage', 'Recycle'), value: 'recycle' },
        { label: label('Cœur', 'Heart'), value: 'heart' },
        { label: label('Goutte', 'Drop'), value: 'drop' },
        { label: label('Soleil', 'Sun'), value: 'sun' },
        { label: label('Livraison', 'Delivery'), value: 'truck' },
        { label: label('Bouclier', 'Shield'), value: 'shield' },
      ],
      required: true,
    },
  ],
  labels: {
    plural: label('Pictogrammes', 'Trust icons'),
    singular: label('Pictogramme', 'Trust icon'),
  },
}
