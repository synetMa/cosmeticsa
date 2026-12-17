import { EcommerceProvider } from '@payloadcms/plugin-ecommerce/client/react'
import React from 'react'

import { currenciesConfig } from '@/config/currencies'
import { AuthProvider } from '@/providers/Auth'
import { SonnerProvider } from '@/providers/Sonner'
import { WishlistProvider } from '@/providers/Wishlist'

/** What the cart shows for each item. */
const cartsFetchQuery = {
  depth: 2,
  populate: {
    products: { enableVariants: true, gallery: true, inventory: true, slug: true, title: true },
    variants: { inventory: true, options: true },
  },
} as const

export const Providers: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AuthProvider>
    <SonnerProvider />
    <EcommerceProvider api={{ cartsFetchQuery }} currenciesConfig={currenciesConfig} enableVariants>
      <WishlistProvider>{children}</WishlistProvider>
    </EcommerceProvider>
  </AuthProvider>
)
