import React from 'react'

import { AccountShell } from '@/components/Account/Shells'
import { OrderList } from '@/components/Orders/OrderList'
import { t } from '@/i18n'
import { requireUser } from '@/lib/account/requireUser'
import { findOrders } from '@/lib/orders/findOrders'
import { privatePage } from '@/lib/pageMetadata'

export const generateMetadata = privatePage(t.account.orders)

export default async function OrdersPage() {
  const { payload, user } = await requireUser('/orders')

  return (
    <AccountShell title={t.account.orders}>
      <OrderList orders={await findOrders(payload, user)} />
    </AccountShell>
  )
}
