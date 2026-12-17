import React from 'react'

import { Checkout } from '@/components/Checkout'
import { t } from '@/i18n'
import { findAddresses } from '@/lib/account/findAddresses'
import { getDelivery } from '@/lib/getDelivery'
import { privatePage } from '@/lib/pageMetadata'
import { getSession } from '@/lib/session'

export const generateMetadata = privatePage(t.checkout.title)

export default async function Page() {
  const [{ payload, user }, delivery] = await Promise.all([getSession(), getDelivery()])
  const addresses = user ? await findAddresses(payload, user) : []
  const last = addresses[0]

  return (
    <div className="container py-10 lg:py-16">
      <h1 className="mb-8 text-[2.125rem] leading-tight text-primary lg:mb-12 lg:text-5xl">
        {t.checkout.title}
      </h1>
      <Checkout
        addresses={addresses}
        delivery={delivery}
        initial={{
          name: last?.name ?? user?.name ?? '',
          address: last?.address ?? '',
          email: user?.email ?? '',
          phone: last?.phone ?? '',
        }}
      />
    </div>
  )
}
