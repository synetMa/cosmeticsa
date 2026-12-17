import React from 'react'

import { CartPage } from '@/components/Cart/CartPage'
import { t } from '@/i18n'
import { getDelivery } from '@/lib/getDelivery'
import { privatePage } from '@/lib/pageMetadata'

export const generateMetadata = privatePage(t.cart.title)

export default async function Page() {
  return (
    <div className="container py-10 lg:py-16">
      <h1 className="mb-8 text-[2.125rem] leading-tight text-primary lg:mb-12 lg:text-5xl">
        {t.cart.title}
      </h1>
      <CartPage delivery={await getDelivery()} />
    </div>
  )
}
