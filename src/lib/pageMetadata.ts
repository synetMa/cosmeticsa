import type { Metadata } from 'next'

import { getStore } from '@/lib/navigation'

/** Title of a private page (cart, account…). Search engines should not list these. */
export const privatePage = (title: string) => async (): Promise<Metadata> => ({
  referrer: 'same-origin',
  robots: { follow: false, index: false },
  title: `${title} | ${(await getStore()).name}`,
})
