import type { Field } from 'payload'

import { slugField as payloadSlugField } from 'payload'

import { slugify } from '@/lib/slugify'

type Options = Omit<NonNullable<Parameters<typeof payloadSlugField>[0]>, 'slugify'>

/** Payload's slug field, with French accents handled. Slugs are shared by every language. */
export const slugField = (options: Options = {}): Field =>
  payloadSlugField({
    ...options,
    slugify: ({ valueToSlugify }) =>
      typeof valueToSlugify === 'string' ? slugify(valueToSlugify) : undefined,
  })
