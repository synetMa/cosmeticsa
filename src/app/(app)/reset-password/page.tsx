import Link from 'next/link'
import React from 'react'

import { ResetPasswordForm } from '@/components/Account/PasswordForms'
import { SignInShell } from '@/components/Account/Shells'
import { Button } from '@/components/ui/button'
import { t } from '@/i18n'
import { privatePage } from '@/lib/pageMetadata'

type Props = { searchParams: Promise<{ token?: string | string[] }> }

export const generateMetadata = privatePage(t.account.resetTitle)

export default async function ResetPasswordPage({ searchParams }: Props) {
  const { token } = await searchParams

  return (
    <SignInShell title={t.account.resetTitle}>
      {typeof token === 'string' && token ? (
        <ResetPasswordForm token={token} />
      ) : (
        <>
          <p className="mb-6">{t.account.resetExpired}</p>
          <Button asChild>
            <Link href="/forgot-password">{t.account.forgotTitle}</Link>
          </Button>
        </>
      )}
    </SignInShell>
  )
}
