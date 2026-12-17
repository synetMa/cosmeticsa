import Link from 'next/link'
import React from 'react'

import { ChangePasswordForm } from '@/components/Account/PasswordForms'
import { ProfileForm } from '@/components/Account/ProfileForm'
import { AccountShell } from '@/components/Account/Shells'
import { OrderList } from '@/components/Orders/OrderList'
import { t } from '@/i18n'
import { requireUser } from '@/lib/account/requireUser'
import { findOrders } from '@/lib/orders/findOrders'
import { privatePage } from '@/lib/pageMetadata'

export const generateMetadata = privatePage(t.account.title)

export default async function AccountPage() {
  const { payload, user } = await requireUser('/account')
  const orders = await findOrders(payload, user, 3)

  return (
    <AccountShell title={t.account.title}>
      <div className="flex flex-col gap-14">
        <section>
          <h2 className="mb-5 text-2xl">{t.account.orders}</h2>
          <OrderList orders={orders} />
          {orders.length ? (
            <Link
              className="mt-3 inline-flex min-h-11 items-center underline underline-offset-4"
              href="/orders"
            >
              {t.account.seeOrders}
            </Link>
          ) : null}
        </section>
        <section>
          <h2 className="mb-5 text-2xl">{t.account.manage}</h2>
          <ProfileForm email={user.email} name={user.name ?? ''} />
        </section>
        <section>
          <h2 className="mb-5 text-2xl">{t.account.passwordTitle}</h2>
          <ChangePasswordForm />
        </section>
      </div>
    </AccountShell>
  )
}
