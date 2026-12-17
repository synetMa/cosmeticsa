import type { RichTextField } from 'payload'

import {
  FixedToolbarFeature,
  HeadingFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

/** Translatable rich text with the store's standard toolbar. */
export const richText = (
  field: Pick<RichTextField, 'name'> & Partial<Pick<RichTextField, 'admin' | 'label' | 'required'>>,
): RichTextField => ({
  ...field,
  type: 'richText',
  editor: lexicalEditor({
    features: ({ rootFeatures }) => [
      ...rootFeatures,
      HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
      FixedToolbarFeature(),
      InlineToolbarFeature(),
    ],
  }),
  localized: true,
})
