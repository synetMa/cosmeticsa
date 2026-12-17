import type { Field, GlobalConfig } from 'payload'

import { adminOnly } from '@/access/adminOnly'
import { revalidateGlobal } from '@/hooks/revalidateGlobal'
import { label } from '@/lib/label'

const texts = (name: string, title: Record<string, string>): Field => ({
  name,
  type: 'group',
  fields: [
    { name: 'title', type: 'text', label: label('Titre', 'Title'), localized: true },
    { name: 'text', type: 'textarea', label: label('Texte', 'Text'), localized: true },
  ],
  label: title,
})

/** Headings of the product pages that are not a category or a brand. */
export const Listings: GlobalConfig = {
  slug: 'listings',
  access: { read: () => true, update: adminOnly },
  admin: { group: label('Réglages', 'Settings') },
  fields: [
    texts('shop', label('Page Boutique', 'Shop page')),
    texts('offers', label('Page Offres', 'Offers page')),
  ],
  hooks: { afterChange: [revalidateGlobal] },
  label: label('Pages de produits', 'Product pages'),
}
