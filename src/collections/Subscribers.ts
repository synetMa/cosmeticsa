import type { CollectionConfig } from 'payload'

import { adminOnly } from '@/access/adminOnly'
import { label } from '@/lib/label'

/** Newsletter sign-ups. Visitors only add themselves through the site's form. */
export const Subscribers: CollectionConfig = {
  slug: 'subscribers',
  access: { create: adminOnly, delete: adminOnly, read: adminOnly, update: adminOnly },
  admin: {
    defaultColumns: ['email', 'createdAt'],
    group: label('Clients', 'Customers'),
    useAsTitle: 'email',
  },
  fields: [{ name: 'email', type: 'email', label: 'E-mail', required: true, unique: true }],
  labels: {
    plural: label('Abonnés newsletter', 'Newsletter subscribers'),
    singular: label('Abonné newsletter', 'Newsletter subscriber'),
  },
}
