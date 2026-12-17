import React from 'react'

import { Addresses } from '@/components/Account/Addresses'
import { AccountShell } from '@/components/Account/Shells'
import { t } from '@/i18n'
import { findAddresses } from '@/lib/account/findAddresses'
import { requireUser } from '@/lib/account/requireUser'
import { privatePage } from '@/lib/pageMetadata'

export const generateMetadata = privatePage(t.account.addresses)

export default async function AddressesPage() {
  const { payload, user } = await requireUser('/account/addresses')

  return (
    <AccountShell title={t.account.addresses}>
      <Addresses addresses={await findAddresses(payload, user)} />
    </AccountShell>
  )
}
