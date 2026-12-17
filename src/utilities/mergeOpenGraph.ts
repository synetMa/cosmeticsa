import type { Metadata } from 'next'

import { getStore } from '@/lib/navigation'

export const mergeOpenGraph = async (
  og?: Partial<Metadata['openGraph']>,
): Promise<Metadata['openGraph']> => ({
  type: 'website',
  locale: 'fr_MA',
  siteName: (await getStore()).name,
  ...og,
})
